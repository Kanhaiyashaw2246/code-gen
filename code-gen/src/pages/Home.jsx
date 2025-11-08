import React, { useEffect, useState } from 'react'
import NavBar from '../components/NavBar'
import Select from 'react-select';
import { BsStars } from "react-icons/bs";
import { HiOutlineCode } from "react-icons/hi";
import Editor, { DiffEditor, useMonaco, loader } from '@monaco-editor/react';
import { IoCloseSharp, IoCopy } from "react-icons/io5";
import { PiExportBold } from "react-icons/pi";
import { ImNewTab } from "react-icons/im";
import { FiRefreshCcw } from "react-icons/fi";
import { GoogleGenAI } from "@google/genai";
import { RiseLoader } from "react-spinners";
import { toast } from 'react-toastify';




function Home() {

    const options = [
        { value: 'html-css', label: 'HTML + CSS' },
        { value: 'html-tailwind', label: 'HTML + Tailwind CSS' },
        { value: 'html-bootstrap', label: 'HTML + Bootstrap' },
        { value: 'html-css-js', label: 'HTML + CSS + JS' },
        { value: 'html-tailwind-bootstrap', label: 'HTML + Tailwind + Bootstrap' },
    ];

    const [outputScreen, setOutputScreen] = useState(false);
    const [tab, setTab] = useState(1);
    const [prompt, setPrompt] = useState('');
    const [framework, setFramework] = useState(options[0]);
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [isNewTabOpen, setIsNewTabOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);


//     useEffect(() => {
//     const root = document.documentElement; 
    
//     // 💡 IMPORTANT: We toggle the standard 'dark' class for Tailwind
//     if (theme === 'dark') {
//         root.classList.add('dark');
//         root.classList.remove('light-theme'); // Clear the old custom class
//     } else {
//         root.classList.remove('dark');
//         root.classList.add('light-theme'); // Keep custom light-theme for CSS variables
//     }
    
//     localStorage.setItem('theme', theme);
// }, [theme]);


    function extractCode(response) {
        const match = response.match(/```(?:\w+)?\n?([\s\S]*?)```/);
        return match ? match[1].trim() : response.trim();
    }


    const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

    async function getResponce() {
        setLoading(true);
        setOutputScreen(false);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
            You are an experienced programmer with expertise in web development and UI/UX design. You create modern, animated, and fully responsive UI components. You are highly skilled in HTML, CSS, Tailwind CSS, Bootstrap, JavaScript, React, Next.js, Vue.js, Angular, and more.
            Now, generate a UI component for: ${prompt}  
            Framework to use: ${framework.value}  
            Requirements:  
            -The code must be clean, well-structured, and easy to understand.  
            -Optimize for SEO where applicable.  
            -Focus on creating a modern, animated, and responsive UI design.  
            -Include high-quality hover effects, shadows, animations, colors, and typography.  
            -Return ONLY the code, formatted properly in **Markdown fenced code blocks**.  
            -Do NOT include explanations, text, comments, or anything else besides the code.  
            -And give the whole code in a single HTML file.`,
        });
        console.log(response.text);
        setCode(extractCode(response.text));
        setOutputScreen(true);
        setLoading(false);
    }

    const copyCode = async (codeToCopy) => {
        try {
            await navigator.clipboard.writeText(codeToCopy);
            console.log('Content copied to clipboard');
            toast.success("Code Copied to Clipboard");
        } catch (err) {
            console.error('Failed to copy: ', err);
            toast.error("Failed to copy code");
        }
    };

    const downnloadFile = () => {
        if (!code.trim()) return toast.error("No code to download");

        const fileName = "GenUI-Code.html"
        const blob = new Blob([code], { type: 'text/plain' });
        let url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("File downloaded");
    };


    return (
        <>
            <NavBar />
            <div className='  flex h-[110%] flex-col md:flex-row items-start px-4 md:px-8 lg:px-[100px] justify-between gap-4 md:gap-[30px] '>
                {/* LEFT COLUMN */}
                <div className="left  w-full md:w-[50%] min-h-[40vh] md:h-[80vh] mt-5 bg-[#141319] p-[20px] rounded-xl">
                    <h3 className="text-[30px] font-semibold sp-text">
                        AI Powered Code Generator
                    </h3>
                    <p className="text-[16px] mt-3 text-gray-400">
                        Generate code snippets in various programming languages using the power of artificial intelligence. Simply describe what you need, and let our AI do the rest!
                    </p>
                    <p className='text-[15px] mt-5 text-[white]'>FrameWork</p>
                    <Select
                        className='mt-4'
                        options={options}
                        styles={{
                            control: (base) => ({
                                ...base,
                                backgroundColor: "#1f2937", 
                                borderColor: "#374151", 
                                color: "white",
                            }),
                            menu: (base) => ({
                                ...base,
                                backgroundColor: "#111827", 
                                border: "1px solid #374151",
                            }),
                            option: (base, state) => ({
                                ...base,
                                backgroundColor: state.isFocused
                                    ? "#374151" 
                                    : state.isSelected
                                        ? "#2563eb" 
                                        : "transparent",
                                color: state.isFocused || state.isSelected ? "white" : "#d1d5db", 
                            }),
                            singleValue: (base) => ({ ...base, color: "white" }),
                            placeholder: (base) => ({ ...base, color: "#9ca3af" }), 
                            input: (base) => ({ ...base, color: "white" }),
                        }}
                        defaultValue={framework}
                        onChange={(e) => setFramework(e.value)}
                    />
                    <p className='text-[15px] mt-5 text-[white]'>
                        Describe your requirements:
                    </p>
                    <textarea
                        onChange={(e) => setPrompt(e.target.value)}
                        value={prompt}
                        className='w-full h-[150px] mt-4 bg-[#1f2937] border border-gray-700 rounded p-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500'
                        placeholder='E.g., Create a React component that fetches data from an API and displays it in a table format.'
                    ></textarea >
                    <button onClick={getResponce} className='flex items-center mt-2 ml-auto p-3 rounded-lg border-0 bg-gradient-to-r from-purple-400 to-purple-600 px-5 gap-2 transition-all hover:opacity-80 hover:scale-105 active:scale-95'>
                        <i><BsStars /></i>   Generate Code
                    </button>
                </div>

                {/* RIGHT COLUMN */}
                <div className="right w-full md:w-[50%] min-h-[40vh] md:h-[80vh] mt-5 rounded-xl bg-[#141319] p-[20px] ">
                    {outputScreen === false ?
                        <>
                            {loading ?
                                <div className="skeleton w-full h-full flex items-center flex-col justify-center text-center">
                                    <RiseLoader color="#8b5cf6" />
                                    <p className='mt-4 text-[16px] text-[gray]'>
                                        Generating your code, please wait...
                                    </p>
                                </div> :

                                <div className="skeleton w-full h-full flex items-center flex-col justify-center text-center">
                                    <div className="circle p-[20px] w-[70px] h-[70px] rounded-[50%] flex items-center justify-center text-[30px] bg-gradient-to-r from-purple-400 to-purple-600 ">
                                        <i><HiOutlineCode /></i>
                                    </div>
                                    <p className='mt-4 text-[16px] text-[gray]'>
                                        Your generated code will appear here.
                                    </p>
                                </div>
                            }
                        </> :
                        <>
                        
                            <div className="top flex items-center gap-[15px] w-full h-[60px] bg-[#1f2937] px-4 rounded-t-lg">
                                <button className={`btn w-[50%] p-[10px] rounded-xl cursor-pointer transition-all ${tab === 1 ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setTab(1)}>
                                    Code Editor
                                </button>
                                <button className={`btn w-[50%] p-[10px] rounded-xl cursor-pointer transition-all ${tab === 2 ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setTab(2)}>
                                    Live Preview
                                </button>
                            </div>
                            <div className="top-2 flex items-center justify-between gap-[15px] w-full h-[60px] bg-[#1f2937] px-4 ">
                                {
                                    tab === 1 ? <>
                                        <div className="left">
                                            <p className='font-bold'>Code Editor</p>
                                        </div>
                                        <div className="right flex items-center gap-[10px]">
                                            <button title='Copy' className="copy text-white w-10 h-10 rounded-xl border border-zinc-800 flex items-center justify-center hover:bg-[#333]" onClick={() => copyCode(code)} ><IoCopy /></button>
                                            <button title='Export' className="export text-white w-10 h-10 rounded-xl border border-zinc-800 flex items-center justify-center hover:bg-[#333]" onClick={downnloadFile} ><PiExportBold /></button>
                                        </div>
                                    </> :
                                        <>
                                            <div className="right">
                                                <p className='font-bold'>Preview</p>
                                            </div>
                                            <div className="right flex items-center gap-[10px]">
                                                <button title="Open in new tab" className="new-tab text-white w-10 h-10 rounded-xl border border-zinc-800 flex items-center justify-center hover:bg-[#333]" onClick={() => { setIsNewTabOpen(true) }}><ImNewTab /></button>
                                                <button title="Refresh" className="refresh text-white w-10 h-10 rounded-xl border border-zinc-800 flex items-center justify-center hover:bg-[#333]" onClick={() => setRefreshKey(prev => prev + 1)}><FiRefreshCcw /></button>
                                            </div>
                                        </>
                                }
                            </div>
                            <div className="editor h-full">
                                {
                                    tab === 1 ?
                                        <Editor
                                            height="100%"
                                            language="html"
                                            theme='vs-dark'
                                            value={code}
                                        />
                                        :
                                        <>
                                            <iframe key={refreshKey} srcDoc={code} className="previwe bg-white text-black w-full h-full flex items-center justify-center ">

                                            </iframe>
                                        </>
                                }
                            </div>
                        </>

                    }
                </div>
            </div>

            {/* ... (The rest of your code for the full-screen preview remains the same) ... */}   
            {isNewTabOpen && (<>
                <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-80 flex items-center justify-center z-50">
                    <div className="relative w-[90%] h-[90%] bg-white rounded-lg overflow-hidden">
                        <div className="top-2 flex items-center justify-between gap-[15px] w-full h-[60px] bg-[#1f2937] px-4 ">
                            <div className="right">
                                <p className='font-bold text-white'>Preview</p>
                            </div>
                            <div className="right flex items-center gap-[10px]">
                                <button className="close w-10 h-10 rounded-xl border border-zinc-800 flex items-center justify-center hover:bg-[#333] text-white" onClick={() => { setIsNewTabOpen(false) }}><IoCloseSharp /></button>
                            </div>
                        </div>
                        <iframe key={refreshKey} srcDoc={code} className="previwe bg-white text-black w-full h-full flex items-center justify-center ">  
                        </iframe>
                    </div>
                </div>
                 </>)}

         </>)}

export default Home