import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const PrivateRoute = () => {
  const auth = useContext(AuthContext);

  if (!auth) return null;

  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-5 text-sm shadow-lg dark:border-slate-800 dark:bg-slate-900">
          Checking your session...
        </div>
      </div>
    );
  }

  if (!auth.user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
