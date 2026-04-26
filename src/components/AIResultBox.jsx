import { Badge } from './Badge';

export const AIResultBox = ({ result }) => {
  if (!result) return null;

  return (
    <div className="bg-surface2 border border-accent/20 p-4 rounded-lg mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
        <h4 className="text-sm font-semibold text-accent">AI Analysis Complete</h4>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-muted mb-1">Category</p>
          <Badge type="category" value={result.Category} />
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Priority</p>
          <Badge type="priority" value={result.Priority} />
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Department</p>
          <p className="text-sm font-medium">{result.Department}</p>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Status</p>
          <Badge type="status" value={result.Status} />
        </div>
      </div>
    </div>
  );
};
