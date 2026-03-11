import React, { useState, useEffect } from 'react';
import { ChefHat, Heart, MessageSquare, Bookmark, TrendingUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Reveal from '../components/Reveal';

const AnimatedCounter = ({ end, duration = 2000 }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime = null;
        let animationFrame;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);

            // Ease out quad
            const easeOut = percentage * (2 - percentage);
            setCount(Math.floor(easeOut * end));

            if (percentage < 1) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                setCount(end);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [end, duration]);

    return <span>{count.toLocaleString()}</span>;
};

export default function Dashboard() {
    const { user } = useAuth();

    // Mock analytics data
    const stats = [
        {
            title: "Total Recipes",
            value: 42,
            icon: ChefHat,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            trend: "+12% this month"
        },
        {
            title: "Total Likes",
            value: 1284,
            icon: Heart,
            color: "text-rose-500",
            bg: "bg-rose-500/10",
            trend: "+24% this month"
        },
        {
            title: "Total Comments",
            value: 342,
            icon: MessageSquare,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            trend: "+8% this month"
        },
        {
            title: "Total Bookmarks",
            value: 891,
            icon: Bookmark,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            trend: "+18% this month"
        }
    ];

    if (!user) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
                <ChefHat className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Login Required</h2>
                <p className="text-slate-600 dark:text-slate-400">Please login to view your analytics dashboard.</p>
            </div>
        );
    }

    return (
        <div className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen py-10 transition-colors duration-200">
            <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28">

                <Reveal animation="fade-in-up">
                    <div className="mb-10">
                        <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-white mb-2">Analytics Dashboard</h1>
                        <p className="text-[#64748B] dark:text-[#94A3B8]">Overview of your recipe performance and community engagement.</p>
                    </div>
                </Reveal>

                {/* Stat Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Reveal key={index} animation="zoom-in" delay={index * 100}>
                                <div
                                    className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 dark:border-slate-800 hover:-translate-y-2 group h-full"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <span className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-50 dark:bg-green-500/10 px-2.5 py-1 rounded-full text-center">
                                            <TrendingUp className="w-3 h-3" />
                                            {stat.trend.split(' ')[0]}
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="text-[#64748B] dark:text-[#94A3B8] font-bold text-sm uppercase tracking-wider mb-1">
                                            {stat.title}
                                        </h3>
                                        <div className="text-4xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
                                            <AnimatedCounter end={stat.value} duration={2000 + (index * 200)} />
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        );
                    })}
                </div>

                {/* Placeholder for future charts */}
                <Reveal animation="fade-in-up" delay={400}>
                    <div className="mt-10 bg-white dark:bg-[#1E293B] p-8 rounded-3xl shadow-sm hover:shadow-lg transition-shadow border border-slate-100 dark:border-slate-800 h-96 flex flex-col items-center justify-center text-center">
                        <TrendingUp className="w-16 h-16 text-slate-200 dark:text-slate-700 mb-4 transition-transform hover:scale-110 duration-300" />
                        <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">Growth Charts Coming Soon</h3>
                        <p className="text-[#64748B] dark:text-[#94A3B8] max-w-sm">We're working on detailed performance graphs to help you track your culinary reach over time.</p>
                    </div>
                </Reveal>

            </div>
        </div>
    );
}
