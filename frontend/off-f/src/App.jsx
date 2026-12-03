import "./App.css";
import Home from "./components/home/Home";
import Signup from "./components/signup/Signup";
import Login from "./components/signup/Login";
import Desboard from "./components/desboard/Desboard";
import Meeting from "./components/pages/Meeting";
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { Routes, Route, Link, Outlet, Navigate } from "react-router";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext.jsx";

function App() {
  const { user } = useContext(AuthContext);

  return (
    <div className="appContainer">
      <Routes>
        <Route path="/" element={<Home />} />
         <Route element={<ProtectedRoute />}/>
        <Route path="/desboard" element={user ? <Desboard /> : <Login />} />
        <Route path="/signup" element={user ? <Signup /> : <Login />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/meeting/:roomId"
          element={user ? <Meeting /> : <Login />}
        />
      </Routes>
    </div>
  );
}

export default App;
