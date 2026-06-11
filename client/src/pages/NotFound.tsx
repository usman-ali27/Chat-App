import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";

const NotFound = () => {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-6 rounded-[2rem] border border-slate-200 bg-white/90 p-12 text-center shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90 dark:text-slate-100">
      <p className="text-7xl font-semibold text-violet-600">404</p>
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for does not exist or has been moved.
        </p>
      </div>
      <Button asChild>
        <Link to="/dashboard">Return to dashboard</Link>
      </Button>
    </div>
  );
};

export default NotFound;
