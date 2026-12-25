"use client";

import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";



const particlesConfig = {
        background: {
            color: {
                value: "#BFDBFE" // light blue background (#bfdbfe = tailwind blue-200)
            }
        },
        fpsLimit: 60,
        particles: {
            number: {
                value: 170,
                density: { enable: true, area: 800 }
            },
            color: { value: "#278cffff" }, // baby blue dots (#93c5fd = tailwind blue-300)
            shape: { type: "circle" },
            opacity: { value: 0.6 },
            size: { value: { min: 2, max: 4 } },
            links: {
                enable: true,
                distance: 150,
                color: "#278cffff", // baby blue lines
                opacity: 0.4,
                width: 1
            },
            move: {
                enable: true,
                speed: 1.2,
                outModes: { default: "bounce" }
            }
        },
        interactivity: {
            events: {
                onHover: { enable: true, mode: "repulse" },
                onClick: { enable: true, mode: "push" }
            },
            modes: {
                push: { quantity: 3 },
                repulse: { distance: 100, duration: 0.4 }
            }
        }
    }
export default function ParticlesBackground() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine); 
    }).then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return <Particles id="tsparticles" options={particlesConfig} className="absolute inset-0 -z-10" />;
}
