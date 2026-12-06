// OTI Diagnostico 360 R2. C# 5 compatible with Windows PowerShell 5.1.
// No writes to disks. Memory test writes only allocated managed memory.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using Microsoft.Win32.SafeHandles;

namespace OTIDiagnostics {
    public sealed class MemoryResult {
        public int bytes { get; set; }
        public int patterns { get; set; }
        public long mismatches { get; set; }
        public long elapsedMs { get; set; }
    }
    public sealed class CpuResult {
        public int operations { get; set; }
        public long elapsedMs { get; set; }
        public bool vectorVerified { get; set; }
        public int mismatches { get; set; }
    }
    public sealed class ReadSample {
        public int sample { get; set; }
        public long offsetMiB { get; set; }
        public int bytes { get; set; }
        public double ms { get; set; }
        public string result { get; set; }
        public int win32Error { get; set; }
    }
    public sealed class DiskResult {
        public int diskIndex { get; set; }
        public string outcome { get; set; }
        public int requested { get; set; }
        public int blockBytes { get; set; }
        public List<ReadSample> samples { get; set; }
    }
    public static class ActiveTests {
        public static MemoryResult Memory(int bytes) {
            if (bytes < 1 || bytes > 16 * 1024 * 1024) throw new ArgumentOutOfRangeException("bytes");
            Stopwatch sw = Stopwatch.StartNew();
            var buffer = new byte[bytes]; long mismatches = 0; int completed = 0;
            byte[] patterns = new byte[] { 0x00, 0xff, 0xaa, 0x55 };
            foreach (byte pattern in patterns) {
                for (int i = 0; i < buffer.Length; i++) buffer[i] = (byte)(pattern ^ (i & 255));
                for (int i = 0; i < buffer.Length; i++) if (buffer[i] != (byte)(pattern ^ (i & 255))) mismatches++;
                if (mismatches != 0) break; completed++;
            }
            Array.Clear(buffer, 0, buffer.Length); GC.KeepAlive(buffer);
            return new MemoryResult { bytes=bytes, patterns=completed, mismatches=mismatches, elapsedMs=sw.ElapsedMilliseconds };
        }
        public static CpuResult Cpu(int milliseconds) {
            if (milliseconds < 20 || milliseconds > 2000) throw new ArgumentOutOfRangeException("milliseconds");
            // Standard published SHA-256 test vector for ASCII "abc".
            byte[] v = new byte[] { 97,98,99 };
            string expected = "BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD";
            int n=0,bad=0; bool verified=false;
            Stopwatch sw=Stopwatch.StartNew();
            using (SHA256 h=SHA256.Create()) {
                do {
                    byte[] digest=h.ComputeHash(v);
                    verified=String.Equals(BitConverter.ToString(digest).Replace("-",""),expected,StringComparison.Ordinal);
                    n++; if (!verified) { bad++; break; }
                } while(sw.ElapsedMilliseconds<milliseconds);
            }
            return new CpuResult { operations=n, elapsedMs=sw.ElapsedMilliseconds, vectorVerified=verified, mismatches=bad };
        }
        private const uint GENERIC_READ=0x80000000, FILE_SHARE_READ=1, FILE_SHARE_WRITE=2, FILE_SHARE_DELETE=4, OPEN_EXISTING=3;
        [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
        private static extern SafeFileHandle CreateFile(string name,uint access,uint share,IntPtr security,uint creation,uint flags,IntPtr template);
        [DllImport("kernel32.dll",SetLastError=true)]
        [return:MarshalAs(UnmanagedType.Bool)]
        private static extern bool SetFilePointerEx(SafeFileHandle file,long move,out long pos,uint method);
        [DllImport("kernel32.dll",SetLastError=true)]
        [return:MarshalAs(UnmanagedType.Bool)]
        private static extern bool ReadFile(SafeFileHandle file,[Out]byte[] buffer,uint count,out uint read,IntPtr overlap);
        public static DiskResult SampleDisk(int index,long capacityBytes) {
            const int chunk=65536, count=32, align=1048576;
            if(index<0 || index>1024 || capacityBytes<16L*align)throw new ArgumentOutOfRangeException("disk");
            var output=new DiskResult{diskIndex=index,outcome="not-tested",requested=count,blockBytes=chunk,samples=new List<ReadSample>()};
            // No write, no exclusive lock, no filesystem modification, no direct IO flags.
            using(SafeFileHandle handle=CreateFile(@"\\.\PhysicalDrive"+index,GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_WRITE|FILE_SHARE_DELETE,IntPtr.Zero,OPEN_EXISTING,0,IntPtr.Zero)) {
                if(handle.IsInvalid){
                    output.outcome="access-unavailable";
                    return output;
                }
                var data=new byte[chunk];
                try {
                    long lastAligned=(capacityBytes-align-chunk)/align*align;
                    Stopwatch total=Stopwatch.StartNew();
                    for(int i=0;i<count;i++) {
                        if(total.ElapsedMilliseconds>10000) {output.outcome="time-budget";return output;}
                        long position=align+(long)((lastAligned-align)/(double)(count-1)*i)/align*align;
                        long pos; uint received=0; Stopwatch sw=Stopwatch.StartNew();
                        bool seek=SetFilePointerEx(handle,position,out pos,0);
                        int seekCode=seek?0:Marshal.GetLastWin32Error();
                        if(!seek || pos!=position) {
                            output.samples.Add(new ReadSample{sample=i+1,offsetMiB=position/align,bytes=0,ms=Math.Round(sw.Elapsed.TotalMilliseconds,3),result="unavailable",win32Error=seekCode});
                            output.outcome="access-unavailable";return output;
                        }
                        bool ok=ReadFile(handle,data,chunk,out received,IntPtr.Zero);
                        int code=ok?0:Marshal.GetLastWin32Error();sw.Stop();
                        // Classify only explicit CRC, sector, read-fault and device-I/O errors as read failures.
                        bool ioFailure=code==23||code==27||code==30||code==1117;
                        string result=ok&&received==chunk?"read":ok?"partial":ioFailure?"error":"unavailable";
                        output.samples.Add(new ReadSample{sample=i+1,offsetMiB=position/align,bytes=(int)received,ms=Math.Round(sw.Elapsed.TotalMilliseconds,3),result=result,win32Error=code});
                        // First error/partial read aborts without retries. Very slow IO also aborts.
                        if(result!="read"){output.outcome=result=="unavailable"?"access-unavailable":"stopped-on-read-failure";return output;}
                        if(sw.ElapsedMilliseconds>1000){output.outcome="stopped-on-slow-read";return output;}
                    }
                    output.outcome="sample-complete";
                    return output;
                } finally { Array.Clear(data,0,data.Length); }
            }
        }
    }
}
