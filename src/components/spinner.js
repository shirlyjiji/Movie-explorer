// src/components/Spinner.jsx
import React from "react";

export default function Spinner({ text = "Loading..." }) {
    return (
        <div className="flex flex-col items-center justify-center h-full">
            <div className="dot-spinner">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
            </div>
            <div className="text-gray-300 mt-3 text-sm">{text}</div>
        </div>
    );
}
