const paths = {
    add: "M12 5v14M5 12h14",
    next: "M4 12h16m-7-7 7 7-7 7",
    back: "M20 12H4m7-7-7 7 7 7",
    close: "M6 6l12 12M18 6 6 18",
    remove: "M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7",
    copy: "M8 8h12v13H8zM4 16H3V3h12v1",
    sample: "M4 4h16v16H4zM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1",
    check: "m4 12 5 5L20 6",
    info: "M12 17v-6m0-4v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
    sparkle: "M10 3c0 6-3 9-8 9 5 0 8 3 8 9 0-6 3-9 8-9-5 0-8-3-8-9ZM19 2v6m-3-3h6",
    layers: "M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
    edit: "m4 16 12-12 4 4L8 20H4zM14 6l4 4",
    external: "M6 18 18 6M7 6h11v11",
};

export function Icon({ name }: { name: keyof typeof paths }) {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={paths[name]} />
    </svg>;
}

export function Logo() {
    return <span className="logo"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        <path fill="#4625c9" d="M1 10 18 1l17 9-17 9Z"/>
        <path fill="#9174ff" d="M1 10v9l17 9v-9Z"/>
        <path fill="#5d39e7" d="M18 19v16l9-5V14Z"/>
        <path fill="#bcadff" d="M27 14v8l8-4v-8Z"/>
    </svg>Tokenfold</span>;
}

function Coin({ x, y, count }: { x: number; y: number; count: number }) {
    return <g transform={`translate(${x} ${y})`}>
        <ellipse rx="59" ry="22" cy="8" fill="#9780fe" opacity=".23" filter="url(#shadow)" />
        {Array.from({ length: count }, (_, i) =>
            <g key={i} transform={`translate(0 ${-11 * i})`}>
                <path d="M-49-10h98V0a49 20 0 0 1-98 0Z" fill="url(#edge)" stroke="#5c3fe8" />
                <ellipse cy="-10" rx="49" ry="20" fill="url(#face)" stroke="#7456ff"/>
                <ellipse cy="-10" rx="40" ry="15.5" stroke="#fff" opacity=".6" fill="none"/>
            </g>)}
        <g transform={`translate(0 ${1 - 11 * count}) scale(1 .46) rotate(-22)`} fill="#f5f1ff">
            <path d="M-21-6 0-18 21-6 0 6ZM-21 3l5-3 16 9L16 0l5 3L0 16Z"/>
        </g>
    </g>;
}

export function Illustration() {
    return <svg className="art" viewBox="0 0 425 208" aria-hidden="true">
        <defs>
            <linearGradient id="edge"><stop stopColor="#7b55ff"/><stop offset=".24" stopColor="#b09aff"/>
                <stop offset=".58" stopColor="#7150fd"/><stop offset="1" stopColor="#4122cc"/></linearGradient>
            <linearGradient id="face" x2="1" y2="1"><stop stopColor="#e8dfff"/><stop offset="1" stopColor="#8a6cff"/></linearGradient>
            <filter id="shadow" x="-50%" y="-60%" width="200%" height="240%"><feGaussianBlur stdDeviation="7"/></filter>
            <pattern id="grid" width="64" height="28" patternUnits="userSpaceOnUse"><path d="M0 0 64 28M64 0 0 28" stroke="#d5ceef" strokeWidth=".75"/></pattern>
            <radialGradient id="fade"><stop offset=".3" stopColor="white"/><stop offset="1" stopColor="black"/></radialGradient>
            <mask id="plane"><ellipse cx="214" cy="137" rx="210" ry="80" fill="url(#fade)"/></mask>
        </defs>
        <path fill="url(#grid)" mask="url(#plane)" d="M0 0h425v208H0z"/>
        <path d="m30 125 134-58 203 88-82 35" fill="none" stroke="#b6a6fd" strokeDasharray="4 5"/>
        <Coin x={168} y={121} count={8}/><Coin x={276} y={141} count={5}/><Coin x={98} y={164} count={3}/>
        <g fill="#805bfe"><path d="M73 41q0 15-13 15 13 0 13 15 0-15 13-15-13 0-13-15Zm254 10q0 12-11 12 11 0 11 12 0-12 11-12-11 0-11-12Z"/>
            <circle cx="311" cy="39" r="3"/><circle cx="41" cy="99" r="2"/></g>
    </svg>;
}
