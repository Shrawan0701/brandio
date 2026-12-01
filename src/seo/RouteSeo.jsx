import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { getPageSeo } from './metadata';

export default function RouteSeo() {
  const { pathname } = useLocation();
  const seo = getPageSeo(pathname);
  return <Helmet>
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <meta name="keywords" content={seo.keywords} />
    <meta name="author" content="Brandio" />
    <meta name="robots" content={seo.robots} />
    <link rel="canonical" href={seo.canonical} />
    <meta property="og:site_name" content="Brandio" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:url" content={seo.canonical} />
    <meta property="og:image" content={seo.image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={seo.imageAlt} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
    <meta name="twitter:image" content={seo.image} />
    <meta name="twitter:image:alt" content={seo.imageAlt} />
    <script id="page-structured-data" type="application/ld+json">{JSON.stringify(seo.structuredData).replaceAll('<', '\\u003c')}</script>
  </Helmet>;
}
