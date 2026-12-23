import ayamBakarImg from '../assets/images/dish_ayam_bakar_madu_1798039409913.jpg';
import nasiGorengImg from '../assets/images/dish_nasi_goreng_kampung_1798039410726.jpg';
import rendangMinangImg from '../assets/images/dish_rendang_minang_1798039412089.jpg';
import sotoLamonganImg from '../assets/images/dish_soto_lamongan_1798039412510.jpg';
import bakwanJagungImg from '../assets/images/dish_bakwan_jagung_1798039412475.jpg';
import esCendolImg from '../assets/images/dish_es_cendol_aren_1798039412800.jpg';

/**
 * Centralized Media Registry.
 * Foto kuliner lokal beresolusi tinggi untuk 6 kategori utama + ilustrasi piring keramik fallback.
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
      <rect width="640" height="480" fill="#F6F2EA"/>
      <circle cx="320" cy="232" r="118" fill="#EFE9DC" stroke="#DFD6C5" stroke-width="2"/>
      <circle cx="320" cy="232" r="88" fill="#FDFBF7" stroke="#E4DDD0" stroke-width="1.5"/>
      <path d="M262 238H378C374 272 350 294 320 294C290 294 266 272 262 238Z" fill="#0F766E" fill-opacity="0.16" stroke="#0F766E" stroke-width="4" stroke-linejoin="round"/>
      <path d="M250 238H390" stroke="#0F766E" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M322 222C322 188 345 166 376 162C374 193 353 218 322 222Z" fill="#F59E0B" fill-opacity="0.45" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
      <text x="320" y="392" text-anchor="middle" fill="#3D544E" font-family="Georgia,serif" font-size="20" font-weight="600">DapurResep Nusantara</text>
    </svg>`
  );

export const MEDIA_PLACEHOLDERS: Record<string, MediaPlaceholderEntry> = {
  'ayam-bakar-madu-teflon': {
    url: ayamBakarImg,
    alt: 'Ayam Bakar Madu Teflon disajikan dengan sambal dan jeruk nipis',
    isPlaceholder: true
  },
  'nasi-goreng-kampung-spesial': {
    url: nasiGorengImg,
    alt: 'Nasi Goreng Kampung Spesial dengan telur mata sapi dan kerupuk',
    isPlaceholder: true
  },
  'rendang-daging-sapi-minang': {
    url: rendangMinangImg,
    alt: 'Rendang Daging Sapi Minang dalam mangkuk keramik hangat',
    isPlaceholder: true
  },
  'soto-ayam-lamongan-koya-gurih': {
    url: sotoLamonganImg,
    alt: 'Soto Ayam Lamongan kuah kuning dengan taburan koya gurih',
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
    url: bakwanJagungImg,
    alt: 'Bakwan Jagung Manis Renyah di atas piring berlapis daun pisang',
    isPlaceholder: true
  },
  'sop-buntut-rempah-kuah-bening': {
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBMKQaQcT4E-BNNWQLbA4zXeGgh_V8287G-Evk0W4bvCQAkghMLpkF98F7lU0_TxBM0eIBmJRkwIdcmqIULba-qo45fYl2B9SCRuip-AVt9ZFXZNpMofjVkyhtFWRltZkhpzEqGXmWUN3hicJ4IOFncJtT8CHFXDhnuTGyxF45JlesfpHj4OcvRRRuQwUNJhPCRdvxZHrOx7oyvHqirCA2Rkb7qXuQWLThTDsGKsZH1LFcZBw',
    alt: 'Sop Buntut Rempah Kuah Bening',
    isPlaceholder: true
  },
  'es-cendol-dawet-gula-aren': {
    url: esCendolImg,
    alt: 'Es Cendol Dawet Gula Aren dalam gelas tinggi berembun',
    isPlaceholder: true
  }
};

export const CATEGORY_PLACEHOLDER_SLUGS: Record<string, string> = {
  'masakan-rumahan': 'rendang-daging-sapi-minang',
  'lauk-harian': 'ayam-bakar-madu-teflon',
  'sarapan-cepat': 'nasi-goreng-kampung-spesial',
  'sayur-sup': 'soto-ayam-lamongan-koya-gurih',
  'camilan-dessert': 'bakwan-jagung-manis-renyah',
  minuman: 'es-cendol-dawet-gula-aren'
};
