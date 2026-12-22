// Stand-in product illustrations, used when the API returns no imageUrl.
// In the real app, image URLs would point to files in S3 behind CloudFront.

const PALETTE = ['#38BDF8', '#A78BFA', '#34D399', '#F59E0B', '#60A5FA', '#22D3EE', '#818CF8', '#4ADE80'];

function colorFor(text) {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return PALETTE[hash % PALETTE.length];
}

function shapes(category, c) {
  switch (category) {
    case 'Laptops':
      return (
        <>
          <rect x="40" y="18" width="120" height="78" rx="6" fill="#1E293B" />
          <rect x="46" y="24" width="108" height="66" rx="3" fill={c} />
          <path d="M20 104h160l-12 14H32z" fill="#CBD5E1" />
          <rect x="84" y="106" width="32" height="4" rx="2" fill="#94A3B8" />
        </>
      );
    case 'Mobiles':
      return (
        <>
          <rect x="68" y="8" width="64" height="124" rx="10" fill="#1E293B" />
          <rect x="72" y="14" width="56" height="112" rx="7" fill={c} />
          <circle cx="100" cy="21" r="2.5" fill="#1E293B" />
        </>
      );
    case 'Monitors':
      return (
        <>
          <rect x="30" y="14" width="140" height="84" rx="5" fill="#1E293B" />
          <rect x="35" y="19" width="130" height="72" fill={c} />
          <rect x="94" y="98" width="12" height="20" fill="#94A3B8" />
          <rect x="72" y="118" width="56" height="6" rx="3" fill="#CBD5E1" />
        </>
      );
    case 'Gaming':
      return (
        <>
          <path d="M80 8Q100 2 120 8L126 124Q100 136 74 124Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M94 12h12l2 112H92z" fill="#1E293B" />
          <circle cx="100" cy="112" r="3" fill="#38BDF8" />
        </>
      );
    case 'Mice':
      return (
        <>
          <path
            d="M100 14c28 0 40 22 40 54v26c0 24-16 38-40 38S60 118 60 94V68c0-32 12-54 40-54z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <path d="M100 14v46" stroke="#94A3B8" strokeWidth="2" />
          <rect x="96" y="28" width="8" height="18" rx="4" fill={c} />
        </>
      );
    default: {
      const keys = [];
      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 11; i++) {
          keys.push(<rect key={`${r}-${i}`} x={22 + i * 13.5} y={44 + r * 14} width="11" height="9" rx="2" fill="#64748B" />);
        }
      }
      return (
        <>
          <rect x="14" y="36" width="172" height="68" rx="8" fill="#1E293B" />
          {keys}
          <rect x="52" y="86" width="96" height="9" rx="2" fill={c} />
        </>
      );
    }
  }
}

export default function ProductArt({ product }) {
  if (product.imageUrl) {
    return <img className="art" src={product.imageUrl} alt={product.name} />;
  }
  return (
    <svg className="art" viewBox="0 0 200 140" role="img" aria-label={`${product.brand} ${product.name}`}>
      {shapes(product.category, colorFor(product.brand))}
    </svg>
  );
}
