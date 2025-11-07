
import React from 'react';

export const PawIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.25 10.125c-.966 0-1.75.784-1.75 1.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75-.784-1.75-1.75-1.75Zm5.5-2.25c-1.105 0-2 .895-2 2s.895 2 2 2 2-.895 2-2-.895-2-2-2Zm6.5 2.25c-.966 0-1.75.784-1.75 1.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75-.784-1.75-1.75-1.75Zm-11 5c-1.38 0-2.5 1.344-2.5 3s1.12 3 2.5 3c1.933 0 2.75-2.5 2.75-3.25 0-.966-.817-1.75-1.812-1.75H8.25Zm10 0h-.438c-1 0-1.812.784-1.812 1.75 0 .75.817 3.25 2.75 3.25 1.38 0 2.5-1.344 2.5-3s-1.12-3-2.5-3Zm-4.812 1.75c-1.243 0-2.188 1.567-2.188 2.25 0 1.38 1.12 2 1.5 2h2c.38 0 1.5-.62 1.5-2 0-.683-.945-2.25-2.188-2.25h-.624Z" />
  </svg>
);

export const LeafIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 8C17 12.4183 13.4183 16 9 16C4.58172 16 1 12.4183 1 8C1 3.58172 4.58172 0 9 0C13.4183 0 17 3.58172 17 8Z" transform="translate(3 4)" />
    <path d="M9 16V22" />
    <path d="M6 22H12" />
    <path d="M15 4C15 6.20914 13.2091 8 11 8" />
  </svg>
);


export const CardsIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.75 6.75a.75.75 0 0 0-.75.75v10.5c0 .414-.336.75-.75.75h-12a.75.75 0 0 0 0 1.5h12c1.241 0 2.25-1.009 2.25-2.25V7.5a.75.75 0 0 0-.75-.75Z"></path>
        <path d="M16.5 2.25a2.25 2.25 0 0 0-2.25 2.25v10.5a2.25 2.25 0 0 0 2.25 2.25h6a2.25 2.25 0 0 0 2.25-2.25V4.5a2.25 2.25 0 0 0-2.25-2.25h-6Zm-15 3.75A2.25 2.25 0 0 0 3.75 1.5h10.5a.75.75 0 0 0 0-1.5H3.75A3.75 3.75 0 0 0 0 3.75v10.5A3.75 3.75 0 0 0 3.75 18h10.5a.75.75 0 0 0 0-1.5H3.75A2.25 2.25 0 0 1 1.5 14.25V6Z"></path>
    </svg>
);

export const ReloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-.53 5.03a.75.75 0 0 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h3.94l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3a.75.75 0 0 0 0-1.06l-3-3Zm1.06 9.44a.75.75 0 1 0-1.06-1.06l-1.72-1.72H9.75a.75.75 0 0 0 0-1.5h-3.94l1.72-1.72a.75.75 0 0 0-1.06-1.06l-3 3a.75.75 0 0 0 0 1.06l3 3Z" clipRule="evenodd"></path>
    </svg>
);
