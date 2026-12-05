const svgToDataUri = require("mini-svg-data-uri");
 
const colors = require("tailwindcss/colors");
const {
  default: flattenColorPalette,
} = require("tailwindcss/lib/util/flattenColorPalette");
/** @type {import('tailwindcss').Config} */
export default {
    //darkMode: ["class"],
    content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
  			mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
  		},
  		keyframes: {
  			fadeInUp: {
  				'0%': { opacity: '0', transform: 'translateY(16px)' },
  				'100%': { opacity: '1', transform: 'translateY(0)' },
  			},
  			floatSlow: {
  				'0%, 100%': { transform: 'translateY(0px)' },
  				'50%': { transform: 'translateY(-8px)' },
  			},
  		},
  		animation: {
  			'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
  			'float-slow': 'floatSlow 5s ease-in-out infinite',
  		},
  	}
  },
  daisyui: {
  	themes: ["dark"],
  },
  plugins: [//require("tailwindcss-animate"),
	require('daisyui'),
	function ({
		matchUtilities,
		theme
	  }) {
		matchUtilities({
		  "bg-grid": (value) => ({
			backgroundImage: `url("${svgToDataUri(
			  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
			)}")`,
		  }),
		  "bg-grid-small": (value) => ({
			backgroundImage: `url("${svgToDataUri(
			  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="8" height="8" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
			)}")`,
		  }),
		  "bg-dot": (value) => ({
			backgroundImage: `url("${svgToDataUri(
			  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" id="pattern-circle" cx="10" cy="10" r="1.6257413380501518"></circle></svg>`
			)}")`,
		  }),
		}, { values: flattenColorPalette(theme("backgroundColor")), type: "color" });
	  },
  ],
 
}

