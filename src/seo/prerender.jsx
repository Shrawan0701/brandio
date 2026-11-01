import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Landing from '../pages/Landing';
import Features from '../pages/Features';
import Payment from '../pages/Payment';
import Faq from '../pages/Faq';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Privacy from '../pages/Privacy';
import Terms from '../pages/Terms';
import RouteSeo from './RouteSeo';

const pages = { '/': Landing, '/features': Features, '/payment': Payment, '/faq': Faq, '/about': About, '/contact': Contact, '/privacy': Privacy, '/terms': Terms };
export function render(path) {
  const Page = pages[path];
  if (!Page) throw new Error(`Unsupported public page: ${path}`);
  const context = {};
  const body = renderToString(<HelmetProvider context={context}><AuthProvider><StaticRouter location={path}><RouteSeo /><Navbar /><main><Page /></main></StaticRouter></AuthProvider></HelmetProvider>);
  const { helmet } = context;
  return { body, head: helmet.title.toString() + helmet.meta.toString() + helmet.link.toString() + helmet.script.toString() };
}
