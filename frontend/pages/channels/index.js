// frontend/pages/channels/index.js
import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { UserContext } from '../_app';
import BootstrapSidebar from '../../components/BootstrapSidebar';
import { useRouter } from 'next/router';

export default function ChannelsPage() {
  const { user } = useContext(UserContext);
  const [channels, setChannels] = useState([]);
  const api = process.env.NEXT_PUBLIC_API_URL;
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    fetchChannels();
  }, [user]);

  async function fetchChannels() {
    try {
      const res = await axios.get(`${api}/channels`, { withCredentials: true });
      setChannels(res.data.channels || []);
    } catch (e) { console.error('fetchChannels', e); }
  }

  async function createChannel(name) {
    try {
      // create channel and get the created channel object in response
      const res = await axios.post(`${api}/channels`, { name }, { withCredentials: true });
      // refresh channels list
      await fetchChannels();
      // if backend returns created channel, open it
      const created = res.data.channel || (res.data && res.data.channels && res.data.channels[0]);
      if (created && created.id) {
        router.push(`/channels/${created.id}`);
      }
    } catch (e) { console.error('createChannel', e); alert('Create failed'); }
  }

  async function handleLogout() {
    try {
      await axios.post(`${api}/auth/logout`, {}, { withCredentials: true });
    } catch (e) { console.error('logout', e); }
    // Redirect to homepage or login
    router.push('/');
  }

  return (
    <div className="container-fluid p-3" style={{height:'100vh'}}>
      <div className="row h-100">
        <div className="col-12 col-md-3">
          <BootstrapSidebar channels={channels} onCreate={createChannel} onLogout={handleLogout} />
        </div>

        <div className="col-12 col-md-6 d-flex align-items-center justify-content-center">
          <div className="text-center">
            <h2>Welcome to Mini Chat</h2>
            <p className="text-muted">Select a channel to start</p>
          </div>
        </div>

        <div className="col-12 col-md-3"></div>
      </div>
    </div>
  );
}
