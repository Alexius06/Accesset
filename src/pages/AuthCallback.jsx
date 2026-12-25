// AuthCallback.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const finishAuth = async () => {
      
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Error getting session:", error.message);
        navigate("/auth");
      } else if (session) {
        console.log("OAuth session:", session);
        navigate("/app");
      }
    };

    finishAuth();
  }, [navigate]);

  
}
