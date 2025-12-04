//ChannelList.jsx
import Link from 'next/link';

export default function ChannelList({ channels }) {
  return (
    <ul>
      {channels.map(ch => (
        <li key={ch.id}>
          <Link href={`/channels/${ch.id}`}>
            { /* put text directly inside Link */ }
            {ch.name} <small>({ch.membersCount})</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}
