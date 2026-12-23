/**
 * Centralized Placeholder Media Registry (Gate W-10).
 * Seluruh gambar seed Stitch diberi tanda isPlaceholder: true dan memiliki inline SVG fallback aman.
 */

export interface MediaPlaceholderEntry {
  url: string;
  alt: string;
  isPlaceholder: true;
}

export const DISH_FALLBACK_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" fill="none">
      <rect width="640" height="480" fill="#F3EFE6"/>
      <circle cx="320" cy="240" r="96" fill="#E4DDD0"/>
      <path d="M250 245h140c0 38-31 68-70 68s-70-30-70-68z" fill="#0F766E" opacity="0.22"/>
      <path d="M268 232h104" stroke="#0F766E" stroke-width="6" stroke-linecap="round"/>
      <text x="320" y="372" text-anchor="middle" fill="#3D544E" font-family="system-ui,sans-serif" font-size="18" font-weight="600">DapurResep Nusantara</text>
    </svg>`
  );

export const MEDIA_PLACEHOLDERS: Record<string, MediaPlaceholderEntry> = {
  'ayam-bakar-madu-teflon': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrAbZHyz5cjc37c13-GVawmznI93bzRT-K4VskvChWku8cqlLJp7TiYGYk6ML78ME3QcjPYXv9CS3VM8JqZZY0sOKCP_gfbMekIlOLLj6kB5_eYxnVAPeou3c3Unr34GzC5YDvUnsCQ0qDLIcM_NZNGtw65xyIh5uOsfu5lzQvJg6itEq2EXt1QzW0lcJsDAkETfBysHbcrjF7F2x30bYMjQgeNlotCDOYf1xjtco_VsOx-vAiC11mLB54yj5N0',
    alt: 'Ayam Bakar Madu Teflon',
    isPlaceholder: true
  },
  'nasi-goreng-kampung-spesial': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBYIris7OAwCZfBJAdiD1DsRtWU1Qr4vivVXvfDQ3BGWktXNJ55R7VZOws-9QHyq260QN6E-qRb-y0WpVsnUvgPj_TRATQHU1tlRr-EJmAliD7bV6-hroM3apqu0fj6c6dVIfkgxh1n6dxy_dJZBCsqDYTn2k4oPdC-ptLrkhvRFaMCSj6k-IJGTSJFq1YMTnY81oGq1MMkklRBHYKsaZUqDbSS7eRfAAGpB2eTtBXvE_liZ7h6OhGwpNspcw',
    alt: 'Nasi Goreng Kampung Spesial',
    isPlaceholder: true
  },
  'rendang-daging-sapi-minang': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCxk0tLiR6Q05FwJa3mrpEz1sXd39HO8YWCeeCqZSa5bnbACqV5V3P5ExKJwxjHe8JgCzMVvyEKtALX-tXSzAxJcqkKaohaEUdfRQRy0qq9gphsxi8TgXtd-uM7QDk22QobLM4XSJY0ZJ9IOYUHAgqF5KoNGKyzQbQObiwPiynDrbxJ03NwMnWvkk7rVIvSB3mGmj-YcHDBK15avQ3FLoFCB7XS7bTUZ7FSSDXjafJ7vh6bT5Lz',
    alt: 'Rendang Daging Sapi Minang',
    isPlaceholder: true
  },
  'soto-ayam-lamongan-koya-gurih': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBsXGKUUNyfghhIZz4Y5AGS7ncAhUKa9JThGdhoWIEaqdOfl0xvM5OOwI9GmQLWD2vWqVRxXPSnPS10aWXYNxVAsMNywgFY3oZX1_O87DrWM4nVkkbciZsQ_e2qyN9YKCByl1FI6ZS1WYUfcygHTGfWUMcxwhdXZvYoxUWlsiqet_cmN8yBwmtNW65ufQaZtUkp7Ls4tso6W8U1JDBn30GXutkISgg4ED3mgAEQdSbAN7pJ3p6qcfwp',
    alt: 'Soto Ayam Lamongan Koya Gurih',
    isPlaceholder: true
  },
  'sayur-asem-jakarta-segar': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrDnMuMkv-IkEBULo58Kg4FPjjdp5RJhRJQTlRea2y8jnrWbVLewhuWhl0pqedTuZGbiNNQ5N0eq7FJ8mBlOyku1gWtW05muNRQtZq8l_TpCY0KCJzDarL_NcyzDRWGlC9Lr32hcbjy1xDzFTWogfF_Tkq3oyr9c8HZq2UuqdpVVtWvhi6V9_qGVbqx2_hTjmA6qYPLyisHP2yMzJ1ZBH7wZnoJK-o9BW7lmso8CAuwuDHN8vvOMHDuA-n_aQA',
    alt: 'Sayur Asem Jakarta Segar',
    isPlaceholder: true
  },
  'tempe-orek-kecap-cabai-iris': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBRUA3pmoYT9h0ouWE3_AGzgyoRZwu45ZCIU3nxuUXO-9nWufrJOBK-_Y-mxAC_voMhlW917ImwDLeEOjliZRjbzKO27xinu52ftgsb1zI8e2ZFS1Ef3eKrFDdjMVrGUYhAi6EbGvTvtdYZ5q-zb_hnMqye7wOdUxQfqh-WJQbD-eLvyxCJ55wDMrorUDwNG-vR8kmlYkjEJb7JikzxLWK_38JrqCEOncwOVXZb7s8lbpzQ',
    alt: 'Tempe Orek Kecap Cabai Iris',
    isPlaceholder: true
  },
  'bakwan-jagung-manis-renyah': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrDBWSe2WLz5NqLEMpJO9FX8aOTYfL5jy6FWBisyI7ekYwaK_V9lB5yG1oTTSZDGkO95yYXAo_I_TTXQZ8UoouJ5UYlTkvJHMFLSqUyni_Vu0mv1ozf6GtZdvc19NG0VlCn9TzKslqRyMINFRm6vCPulYF3H1H2BuUWYnEJZu5mVzjBIngapO4d__K6wtiIIYYmXrgPqSWA7lMUe5YIDRfqws-5kaBJFNj_DwIwkdShualrReSPTJw',
    alt: 'Bakwan Jagung Manis Renyah',
    isPlaceholder: true
  },
  'sop-buntut-rempah-kuah-bening': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBMKQaQcT4E-BNNWQLbA4zXeGgh_V8287G-Evk0W4bvCQAkghMLpkF98F7lU0_TxBM0eIBmJRkwIdcmqIULba-qo45fYl2B9SCRuip-AVt9ZFXZNpMofjVkyhtFWRltZkhpzEqGXmWUN3hicJ4IOFncJtT8CHFXDhnuTGyxF45JlesfpHj4OcvRRRuQwUNJhPCRdvxZHrOx7oyvHqirCA2Rkb7qXuQWLThTDsGKsZH1LFcZBw',
    alt: 'Sop Buntut Rempah Kuah Bening',
    isPlaceholder: true
  },
  'es-cendol-dawet-gula-aren': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBw0aU9cCwiam41QJuJYviake4lb31C0g2gQSZMfS9eZMhNCkwFhDUm36mA98RpzPyEyWZrBSGp0lhaAZ6rTE9Jb_0o6utcQOHQPuB859sshHj4BcYHkaqK0I2WabikKSwDaPkUlUkPjNu0zN-_6f_REM00BBLHRWl6X4tkqQNbAfGYFhT66_eIKj2rJKi09SNjWOyQHw4wWe3m8HhMi9U5QpNhUPOsNVlFqGiCkjFPiOVU',
    alt: 'Es Cendol Dawet Gula Aren',
    isPlaceholder: true
  }
};

export const CATEGORY_PLACEHOLDER_SLUGS: Record<string, string> = {
  'masakan-rumahan': 'rendang-daging-sapi-minang',
  'lauk-harian': 'ayam-bakar-madu-teflon',
  'sarapan-cepat': 'nasi-goreng-kampung-spesial',
  'sayur-sup': 'sayur-asem-jakarta-segar',
  'camilan-dessert': 'bakwan-jagung-manis-renyah',
  minuman: 'es-cendol-dawet-gula-aren'
};
