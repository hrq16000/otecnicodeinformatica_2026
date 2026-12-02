import { ErrorRecovery } from "@/components/ErrorRecovery";

/** 404: navegação recuperável, noindex/nofollow, sem canonical ou schema. */
const NotFound = () => <ErrorRecovery kind="notFound" />;

export default NotFound;
