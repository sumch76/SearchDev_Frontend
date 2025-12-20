import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "@/utils/constants";
import { addRequest, removeRequest } from "@/utils/requestSlice";
import toast, { Toaster } from 'react-hot-toast';

const Requests = () => {
    const dispatch = useDispatch();
    const request = useSelector((store) => store.request);

    const reviewRequest = async (status, _id) => {
        try {
            await axios.post(BASE_URL + "/request/review/" + status + "/" + _id,
                {}, {
                withCredentials: true
            }
            );
            console.log(`Request ${status}:`, _id);

            if (status === "accepted") {
                toast.success(`Request accepted!`, {
                    position: "bottom-right"
                });
            }
            else if (status === "rejected") {
                toast.error(`Request rejected!`,
                    {
                        position: "bottom-right"
                    }
                );
            }
            dispatch(removeRequest(_id));
        } catch (error) {
            console.error("Error reviewing request:", error);
            toast.error(`Failed to ${status} request`)
        }
    }

    const getRequest = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/user/requests/received`, {
                withCredentials: true,
            });
            dispatch(addRequest(response.data.data || []));
        } catch (error) {
            console.error("Error fetching requests:", error);
        }
    };

    useEffect(() => {
        getRequest();
    }, []);

    if (!request || request.length === 0) return (
        <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center pt-20">
            <div className="text-center p-8 bg-slate-800/50 rounded-3xl border border-slate-700 backdrop-blur-sm shadow-xl">
                <div className="bg-slate-700/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">No New Requests</h1>
                <p className="text-slate-400">You're all caught up! Check back later.</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-28 pb-12 px-4 sm:px-6 lg:px-8">
            <Toaster />

            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-8 pl-2 border-l-4 border-pink-500">
                    Connection Requests <span className="text-slate-400 text-lg font-normal ml-2">({request.length})</span>
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {request.map((req) => {
                        const user = req.fromUserId;
                        return (
                            <div
                                key={req._id}
                                className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group"
                            >
                                {/* Image Section */}
                                <div className="relative h-64 overflow-hidden">
                                    {user.photoURL ? (
                                        <img
                                            src={user.photoURL}
                                            alt={`${user.firstName}'s Photo`}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                                            <span className="text-slate-500 font-medium">No Image</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90"></div>

                                    {/* Overlay Info */}
                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                            {user.firstName} {user.lastName}
                                            {user.age && <span className="text-sm font-normal bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">{user.age}</span>}
                                        </h3>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-4 pt-2">
                                    <p className="text-slate-400 text-sm line-clamp-2 mb-4 min-h-[2.5rem]">
                                        {user.about || "No bio available"}
                                    </p>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => reviewRequest("rejected", req._id)}
                                            className="flex-1 py-2.5 rounded-xl border border-red-500/50 text-red-400 font-medium hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                            Reject
                                        </button>
                                        <button
                                            onClick={() => reviewRequest("accepted", req._id)}
                                            className="flex-1 py-2.5 rounded-xl bg-green-600 text-white font-medium hover:bg-green-500 transition-colors shadow-lg shadow-green-900/20 flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Accept
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Requests;
