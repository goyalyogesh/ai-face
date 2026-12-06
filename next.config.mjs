export default {
  poweredByHeader: false,
  // One address for search engines: send www to the bare domain.
  async redirects() {
    return [{ source: '/:path*', has: [{ type: 'host', value: 'www.aiface.ca' }], destination: 'https://aiface.ca/:path*', permanent: true }];
  },
};
