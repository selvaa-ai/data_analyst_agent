import { useDataset } from "../context/DatasetContext";
import ChatBox from "../components/ChatBox";
import EmptyState from "../components/EmptyState";

export default function ChatPage() {
  const { dataset } = useDataset();

  if (!dataset) {
    return (
      <EmptyState
        title="No dataset yet"
        text="Upload a file to start chatting with your data."
        to="/upload"
        action="Upload a file"
      />
    );
  }
  if (!dataset.decided) {
    return (
      <EmptyState
        title="Review your data first"
        text="Approve or skip cleaning before asking questions."
        to="/review"
        action="Go to review"
      />
    );
  }
  return <ChatBox sessionId={dataset.sessionId} fileName={dataset.fileName} />;
}