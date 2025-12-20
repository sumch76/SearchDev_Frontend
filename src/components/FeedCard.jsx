import { BASE_URL } from '@/utils/constants';
import { removeUserFromFeed } from '@/utils/feedSlice';
import React from 'react';
import { useDispatch } from 'react-redux';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';

const FeedCard = ({ user = {}, showActions = true }) => {
  const { _id, firstName, lastName, photoURL, age, gender, about } = user;
  const dispatch = useDispatch();
  const [showInfo, setShowInfo] = React.useState(false);

  const handleSendRequest = async (status, _id) => {
    try {
      const response = await axios.post(BASE_URL + "/request/send/" + status + "/" + _id,
        {}, {
        withCredentials: true,
      }
      );
      console.log(response);

      if (status === "interested") {
        toast.success(`You are interested in ${firstName}`, {
          position: "bottom-right"
        });
      }
      else if (status === "ignored") {
        toast.error(`ME nhi sehta ${firstName}😭!`,
          {
            position: "bottom-right"
          }
        );
      }
      dispatch(removeUserFromFeed(_id))

    } catch (error) {
    }
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <Toaster />

      {/* Main Card Container - Tinder Style */}
      <div className="relative w-full max-w-sm md:max-w-md h-[75vh] md:h-[calc(100vh-160px)] min-h-[500px] bg-black rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:scale-[1.01]">

        {/* Full Height Image */}
        <div className="absolute inset-0 w-full h-full">
          {photoURL ? (
            <img
              src={photoURL}
              alt={`${firstName}'s Profile`}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
              <div className="text-center">
                <svg className="w-20 h-20 mx-auto text-slate-600 mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                <span className="text-slate-500 text-lg font-medium">No Image Available</span>
              </div>
            </div>
          )}

          {/* Gradient Overlay - Bottom to Top */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        </div>

        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-28 text-white z-10 bg-gradient-to-t from-black via-black/80 to-transparent pt-20">
          <div className="flex items-end justify-between mb-2">
            <div className="flex items-end gap-3">
              <h2 className="text-4xl font-bold drop-shadow-lg">
                {firstName} <span className="font-normal">{lastName}</span>
              </h2>
              {age && (
                <span className="text-2xl font-medium mb-1 opacity-90">{age}</span>
              )}
            </div>

            {/* Info Icon */}
            <button
              onClick={() => setShowInfo(true)}
              className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center mb-2 opacity-80 hover:opacity-100 transition-opacity hover:bg-white/20"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {gender && (
              <div className="flex items-center space-x-1 bg-white/20 backdrop-blur-md rounded-full px-3 py-1 border border-white/10">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium capitalize">{gender}</span>
              </div>
            )}
          </div>

          {/* Bio Section */}
          {about && (
            <div className="mb-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-1">About</h3>
              <p className="text-white text-base leading-relaxed line-clamp-3 drop-shadow-md">
                {about}
              </p>
            </div>
          )}
        </div>

        {/* Floating Action Buttons */}
        {showActions && (
          <div className="absolute bottom-6 left-0 right-0 z-20 px-6">
            <div className="flex justify-center items-center gap-6">
              {/* Ignore Button */}
              <button
                onClick={() => handleSendRequest('ignored', _id)}
                className="group w-16 h-16 bg-slate-900/80 backdrop-blur-sm border-2 border-red-500 rounded-full flex items-center justify-center hover:bg-red-500 transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-red-500/50"
              >
                <svg
                  className="w-8 h-8 text-red-500 group-hover:text-white transition-colors duration-300"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* Super Like / Star Button (Optional - Middle) */}
              <button
                className="group w-12 h-12 bg-slate-900/80 backdrop-blur-sm border-2 border-blue-400 rounded-full flex items-center justify-center hover:bg-blue-400 transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-blue-400/50"
              >
                <svg
                  className="w-6 h-6 text-blue-400 group-hover:text-white transition-colors duration-300"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>

              {/* Like Button */}
              <button
                onClick={() => handleSendRequest('interested', _id)}
                className="group w-16 h-16 bg-slate-900/80 backdrop-blur-sm border-2 border-green-500 rounded-full flex items-center justify-center hover:bg-green-500 transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-green-500/50"
              >
                <svg
                  className="w-8 h-8 text-green-500 group-hover:text-white transition-colors duration-300"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden max-h-[90vh] overflow-y-auto">

            {/* Close Button */}
            <button
              onClick={() => setShowInfo(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Image */}
            <div className="relative h-64 sm:h-80">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={firstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                  <span className="text-slate-500">No Image</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
            </div>

            {/* Modal Content */}
            <div className="p-6 sm:p-8 -mt-20 relative">
              <div className="flex items-end gap-3 mb-4">
                <h2 className="text-4xl font-bold text-white">
                  {firstName} {lastName}
                </h2>
                {age && (
                  <span className="text-2xl text-slate-300 mb-1">{age}</span>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-6">
                {gender && (
                  <div className="flex items-center space-x-2 bg-slate-800 rounded-full px-4 py-2 border border-slate-700">
                    <span className="text-slate-300 capitalize">{gender}</span>
                  </div>
                )}
              </div>

              {/* About Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-slate-700 pb-2">About Me</h3>
                <p className="text-slate-300 leading-relaxed text-lg">
                  {about || "No bio available."}
                </p>
              </div>

              {/* Action Buttons in Modal */}
              <div className="flex gap-4 mt-8 pt-6 border-t border-slate-700">
                <button
                  onClick={() => {
                    handleSendRequest('ignored', _id);
                    setShowInfo(false);
                  }}
                  className="flex-1 py-3 rounded-xl border-2 border-red-500 text-red-500 font-semibold hover:bg-red-500 hover:text-white transition-colors uppercase tracking-wide"
                >
                  Nope
                </button>
                <button
                  onClick={() => {
                    handleSendRequest('interested', _id);
                    setShowInfo(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-red-500 text-white font-semibold hover:from-pink-600 hover:to-red-600 transition-colors uppercase tracking-wide shadow-lg"
                >
                  Like
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedCard;
