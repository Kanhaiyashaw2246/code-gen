import React, { useEffect, useState } from 'react'
import { FaUser } from 'react-icons/fa'
import { HiSun,HiMoon } from 'react-icons/hi'
import { RiSettings3Fill } from 'react-icons/ri'

const Navbar = () => {

  const [theme, setTheme] = useState(
        // Initialize state: Check local storage first, then system preference, default to 'dark'
        localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    );

    // 2. Effect to apply the theme class to the <html> tag
    useEffect(() => {
        const root = document.documentElement; 
        root.classList.remove('light-theme', 'dark-theme'); 
        
        // Add the current theme class (using 'light-theme' as defined in your CSS)
        if (theme === 'light') {
            root.classList.add('light-theme');
        } else {
            // Assuming your default :root styles are for the 'dark' theme
            root.classList.remove('light-theme'); 
        }
        
        // 3. Persist the theme choice
        localStorage.setItem('theme', theme);
    }, [theme]); // Re-run whenever the theme state changes

    // 4. Toggling function
    const toggleTheme = () => {
        setTheme(currentTheme => (currentTheme === 'dark' ? 'light' : 'dark'));
    };
  
  return (
    <>
     <div className="nav flex items-center justify-between px-4 md:px-8 lg:px-[100px] h-[90px] border-b-[1px] border-gray-800">
    <div className="logo">
        <h3 className='text-[20px] md:text-[25px] font-[700] sp-text'>GenUI</h3>
    </div>
    <div className="icons flex items-center gap-[10px] md:gap-[15px]">
        
        <button 
            onClick={toggleTheme} 
            className="light-dark-mode icon text-xl p-2 rounded-full hover:bg-[#6a7687] transition-colors" 
            aria-label="Toggle dark/light mode"
        >
            {theme === 'dark' ? <HiSun /> : <HiMoon />}
        </button>
        <button className="icon text-xl p-2 rounded-full hover:bg-[#6a7687] transition-colors" aria-label="User profile">
            <FaUser />
        </button>
    </div>
</div>
    </>
  )
}

export default Navbar