import { Navigate, useLocation } from "react-router-dom";
import { isLoggedIn, setRedirect } from "../account.js";
import { routes } from "../../routes.js";

const ProtectedRoute = ({ children }) => {
  const { pathname } = useLocation();

  if (!isLoggedIn()) {
    setRedirect(pathname);
    return <Navigate to={routes.sign} replace />;
  }

  return children;
};

export default ProtectedRoute;