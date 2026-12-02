const paths = {
    store: 'M3 9l2-5h14l2 5v2a3 3 0 0 1-5 2 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-5-2V9zm2 5v7h14v-7M10 21v-5h4v5',
    home: 'M3 11l9-8 9 8M5 10v11h14V10M9 21v-7h6v7',
    box: 'M12 3l9 5v9l-9 5-9-5V8l9-5zM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5',
    receipt: 'M5 3h14v18l-3-2-4 2-4-2-3 2V3zM8 7h8M8 11h8M8 15h5',
    credit: 'M3 5h18v14H3zM3 9h18M7 15h4',
    truck: 'M3 5h12v12H3zM15 9h4l3 4v4h-7M7 17v1a2 2 0 1 0 4 0v-1M16 17v1a2 2 0 1 0 4 0v-1',
    plus: 'M12 5v14M5 12h14', edit: 'M4 16l12-12 4 4L8 20H4v-4zM14 6l4 4',
    search: 'M15.5 15.5L21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
    moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z', sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
    menu: 'M4 6h16M4 12h16M4 18h16', close: 'M6 6l12 12M18 6L6 18', more: 'M5 12h.01M12 12h.01M19 12h.01',
    settings: 'M4 7h16M4 17h16M9 4v6m6 4v6', arrow: 'M4 12h16m-6-6 6 6-6 6',
    warning: 'M12 3l10 18H2L12 3zM12 9v5m0 3h.01', check: 'M5 12l4 4L19 6',
    history: 'M4 12a8 8 0 1 0 2-6M4 3v5h5M12 8v5l3 2', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    chart: 'M4 3v18h17M8 16v-4m5 4V8m5 8V5', info: 'M12 10v6m0-9h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
};
export default function Icon({ name, size = 20, className = '' }) {
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={paths[name] ?? paths.box}/>
    </svg>;
}
