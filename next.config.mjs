export default {
  poweredByHeader: false,
  async redirects() {
    return [
      // One address for search engines: send www to the bare domain.
      { source: '/:path*', has: [{ type: 'host', value: 'www.aiface.ca' }], destination: 'https://aiface.ca/:path*', permanent: true },
      // Old Canada filter address.
      { source: '/news', has: [{ type: 'query', key: 'filter', value: 'canada' }], destination: '/canada', permanent: true },
    ];
  },
};
