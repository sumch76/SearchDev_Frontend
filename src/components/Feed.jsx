import { BASE_URL } from '@/utils/constants';
import { addFeed } from '@/utils/feedSlice';
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import FeedCard from './FeedCard';

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();

  const getFeed = async () => {
    if (feed) return
    try {
      console.log("Fetching feed from:", BASE_URL + "/feed");
      const response = await axios.get(BASE_URL + "/feed", {
        withCredentials: true,
      });
      console.log("Feed response:", response.data);
      dispatch(addFeed(response?.data?.data));

    } catch (error) {
      console.error("Error fetching feed:", error.message);
    }
  };

  useEffect(() => {
    getFeed();
  }, []);

  if (!feed) return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
        <p className="text-2xl font-bold text-white">Loading feed...</p>
      </div>
    </div>
  );

  if (feed.length === 0) return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center pt-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-4">No more profiles!</h1>
        <p className="text-slate-400">Come back later for more matches.</p>
      </div>
    </div>
  );

  return (
    feed && (
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20 pb-10">
        <div className="flex items-center justify-center p-4">
          <FeedCard user={feed[0]} />
        </div>
      </div>
    )
  )
}

export default Feed;
