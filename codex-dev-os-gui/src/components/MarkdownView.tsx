import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string | null | undefined;
  empty?: string;
}

export default function MarkdownView({ content, empty = "（暂无内容）" }: Props) {
  if (!content || content.trim() === "") {
    return <div className="text-slate-400 text-sm italic py-4">{empty}</div>;
  }
  return (
    <div className="md-view">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
