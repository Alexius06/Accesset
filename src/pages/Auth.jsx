import React, { useState, useEffect } from "react";

import dayjs from "dayjs";

import * as Lucide from "lucide-react";
import "tailwindcss/tailwind.css";
import { useNavigate } from "react-router-dom";
import { Navigate } from "react-router-dom";


import ParticlesBackground from "../components/particlesbg";
import NavBar from "../components/navbar";

import { supabase } from "../supabaseClient";

export async function handleLogout() {
        await supabase.auth.signOut();
    }
export default function Auth() {
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    // Auth session tracking
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            console.log("OAuth session:", session);
            setSession(session);
            setLoading(false);
            if (session) {
                navigate("/Home", { replace: true }); // if already logged in, redirect
            }
        });
        const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
            setSession(session);
            if (event === "SIGNED_IN" && session) {
                navigate("/Home", { replace: true });
            }
            if (event === "SIGNED_OUT") {
                navigate("/auth", { replace: true }); // optional: redirect to login when logged out
            }

        });
        return () => listener.subscription.unsubscribe();
    }, [navigate]);




    // Handle Auth (Google or email/password quick demo)
    async function handleAuthGoogle() {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: "http://localhost:5173/auth/callback" }
        });
        error ? alert(error.message) : null;
    }


    //password visibility
    const [visible, setVisibility] = useState(false);


    // login
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");

    async function handleLogin(e) {
        console.log(loginEmail, loginPassword);
        e.preventDefault();
        const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
        error ? alert(error.message) : null;
    }

    //register
    const [registerName, setRegisterName] = useState("");
    const [registerEmail, setRegisterEmail] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");

    async function handleRegister(e) {
        e.preventDefault();
        const { error } = await supabase.auth.signUp({
            email: registerEmail,
            password: registerPassword,
            options: {
                data: {
                    name: registerName,
                },
            },
        });
        error ? alert(error.message) : null;
    }


    const [isFlipped, setIsFlipped] = useState(false);

    const handleShowRegister = () => {
        setIsFlipped(true);
    };

    const handleShowLogin = () => {
        setIsFlipped(false);
    };

    const particlesInit = async (main) => {
        // Load the full tsParticles package
        await loadFull(main);
    };


    if (loading) return <div>Loading...</div>;



    return !session ? (
        <div className="  flex items-center justify-center">
            <ParticlesBackground />
            
            <div
                className={`relative mt-40 w-full my-auto h-screen max-w-md pt-10 perspective transition-transform duration-700 ${isFlipped ? "rotate-y-180" : ""
                    }`}
                id="flip-container"
            >
                {/* Login Section */}
                <section
                    className={`w-full max-w-md bg-white rounded-lg shadow-md p-6 border-t-4 border-blue-500 absolute transition-transform duration-700 ${isFlipped ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
                        }`}
                    id="login"
                >
                    <div className="-mt-7 mx-auto w-20 h-10 bg-blue-200 border-4 border-t-0 border-blue-500 rounded-b-full shadow-md z-50"></div>
                    <h2 className="text-2xl font-bold text-[#93c5fd] text-center mb-6" style={{ fontFamily: "Poppins, sans-serif" }}>
                        Accesset
                    </h2>
                    <p className="text-gray-600 text-center mb-6">One solution for your IT asset management needs</p>
                    <form onSubmit={handleLogin}>
                        {/* Email Input */}
                        <div className="mb-4 relative">
                            <label className="block text-gray-700 font-medium mb-2" htmlFor="email">
                                Email
                            </label>
                            <div className="flex items-center border rounded-lg focus-within:ring-2 focus-within:ring-gray-500">
                                <Lucide.Mail className="w-5 h-5 text-gray-500 mr-2 pl-1 block" />
                                <input
                                    type="email"
                                    className="w-full px-4 bg-gray-100 py-2 text-black focus:outline-none"
                                    placeholder="Enter your email"
                                    value={loginEmail}
                                    onChange={(e) => {
                                        setLoginEmail(e.target.value);

                                    }}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="mb-6 relative">
                            <label className="block text-gray-700 font-medium mb-2" htmlFor="password">
                                Password
                            </label>
                            <div className="flex items-center border rounded-lg focus-within:ring-2 focus-within:ring-gray-500">
                                <Lucide.Lock className="w-5 h-5 text-gray-500 mr-2 pl-1 block" />
                                <input
                                    type={visible ? "text" : "password"}
                                    className="w-full px-4 py-2 bg-gray-100 focus:outline-none text-black"
                                    placeholder="Enter your password"
                                    value={loginPassword}
                                    onChange={(e) => {
                                        setLoginPassword(e.target.value);

                                    }}
                                    required
                                />
                                <button type="button" onClick={() => setVisibility(!visible)} className="px-2 focus:outline-none">
                                    {visible ? (
                                        <Lucide.EyeOff className="w-5 h-5 text-gray-500" />
                                    ) : (
                                        <Lucide.Eye className="w-5 h-5 text-gray-500" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Login Button */}
                        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition">
                            Login
                        </button>
                    </form>

                    <div className="flex items-center my-4">
                        <div className="flex-grow border-t border-gray-300"></div>
                        <span className="px-4 text-gray-500 text-sm">or</span>
                        <div className="flex-grow border-t border-gray-300"></div>
                    </div>

                    {/* Google Sign-In Button */}
                    <div>
                        <button onClick={handleAuthGoogle} className="w-full flex items-center justify-center border border-gray-300 py-2 rounded-lg hover:bg-gray-300 bg-gray-200 transition">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/375px-Google_%22G%22_logo.svg.png"
                                alt="Google Logo"
                                className="h-5 w-5  mr-2"
                            />
                            Sign in with Google
                        </button>
                    </div>

                    <p className="text-center text-gray-600 mt-4">
                        Don't have an account?{" "}
                        <button onClick={handleShowRegister} className="text-blue-500 hover:underline border-0">
                            Register
                        </button>
                    </p>
                </section>

                {/* Register Section */}
                <section
                    className={`w-full max-w-md bg-white rounded-lg shadow-md p-6 border-t-4 border-blue-500 absolute transition-transform duration-700 ${isFlipped ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                        } rotate-y-180`}
                    id="register"
                >
                    <div className="-mt-7 mx-auto w-20 h-10 bg-blue-200 border-4 border-t-0 border-blue-500 rounded-b-full shadow-md z-50"></div>
                    <h2 className="text-2xl font-bold text-[#93c5fd] text-center mb-6" style={{ fontFamily: "Poppins, sans-serif" }}>
                        Create an Account
                    </h2>
                    <p className="text-gray-600 text-center mb-6">Join Accesset to manage your IT assets efficiently</p>
                    <form onSubmit={handleRegister}>
                        {/* Name Input */}
                        <div className="mb-4 relative">
                            <label className="block text-gray-700 font-medium mb-2" htmlFor="name">
                                Name
                            </label>
                            <div className="flex items-center border rounded-lg focus-within:ring-2 focus-within:ring-gray-500">
                                <Lucide.User className="w-5 h-5 text-gray-500 mr-2 pl-1 block" />
                                <input
                                    type="text"
                                    id="name"
                                    className="w-full px-4 py-2 bg-gray-100 text-black focus:outline-none"
                                    placeholder="Enter your name"
                                    value={registerName}
                                    onChange={(e) => setRegisterName(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Email Input */}
                        <div className="mb-4 relative">
                            <label className="block text-gray-700 font-medium mb-2" htmlFor="email">
                                Email
                            </label>
                            <div className="flex items-center border rounded-lg focus-within:ring-2 focus-within:ring-gray-500">
                                <Lucide.Mail className="w-5 h-5 text-gray-500 mr-2 pl-1 block" />
                                <input
                                    type="email"
                                    className="w-full px-4 py-2 bg-gray-100 text-black focus:outline-none"
                                    placeholder="Enter your email"
                                    value={registerEmail}
                                    onChange={(e) => setRegisterEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="mb-4 relative">
                            <label className="block text-gray-700 font-medium mb-2" htmlFor="password">
                                Password
                            </label>
                            <div className="flex items-center border rounded-lg focus-within:ring-2 focus-within:ring-gray-500">
                                <Lucide.Lock className="w-5 h-5 text-gray-500 mr-2 pl-1 block" />
                                <input
                                    type={visible ? "text" : "password"}
                                    className="w-full px-4 py-2 text-black bg-gray-100 focus:outline-none"
                                    placeholder="Enter your password"
                                    value={registerPassword}
                                    onChange={(e) => setRegisterPassword(e.target.value)}
                                    required
                                />
                                <button type="button" onClick={() => setVisibility(!visible)} className="px-2 focus:outline-none">
                                    {visible ? (
                                        <Lucide.EyeOff className="w-5 h-5 text-gray-500" />
                                    ) : (
                                        <Lucide.Eye className="w-5 h-5 text-gray-500" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Register Button */}
                        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition">
                            Register
                        </button>
                    </form>

                    <div className="flex items-center my-4">
                        <div className="flex-grow border-t border-gray-300"></div>
                        <span className="px-4 text-gray-500 text-sm">or</span>
                        <div className="flex-grow border-t border-gray-300"></div>
                    </div>

                    {/* Google Sign-In Button */}
                    <div>
                        <button onClick={handleAuthGoogle} className="w-full flex items-center justify-center border border-gray-300 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/375px-Google_%22G%22_logo.svg.png"
                                alt="Google Logo"
                                className="h-5 w-5  mr-2"
                            />
                            Sign in with Google
                        </button>
                    </div>

                    <p className="text-center text-gray-600 mt-4">
                        Already have an account?{" "}
                        <button onClick={handleShowLogin} className="text-blue-500 hover:underline border-0">
                            Login
                        </button>
                    </p>
                </section>
            </div>
        </div>
    ) : <Navigate to="/Home" replace />;
};

