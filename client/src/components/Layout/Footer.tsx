import React from 'react';
import { Link } from 'react-router-dom';
import { Vote } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <Vote className="h-6 w-6 text-ballot-gold" />
              <span className="text-xl font-bold tracking-tight text-white">VoteIQ</span>
            </Link>
            <p className="text-sm text-slate-400 mb-4 max-w-sm">
              Empowering citizens with the knowledge to participate fully in democracy. 
              Understand your vote, track election timelines, and get answers to your questions.
            </p>
            <p className="text-xs text-slate-500 italic">
              Disclaimer: For educational purposes only. Not affiliated with any government, political party, or official election authority.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Learn</h3>
            <ul className="space-y-2">
              <li><Link to="/learn/voter-registration" className="text-sm hover:text-white transition-colors">Voter Registration</Link></li>
              <li><Link to="/learn/how-elections-work" className="text-sm hover:text-white transition-colors">How Elections Work</Link></li>
              <li><Link to="/learn/types-of-elections" className="text-sm hover:text-white transition-colors">Types of Elections</Link></li>
              <li><Link to="/learn/electoral-systems" className="text-sm hover:text-white transition-colors">Electoral Systems</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Platform</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-sm hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/timeline" className="text-sm hover:text-white transition-colors">Visual Timelines</Link></li>
              <li><Link to="/chat" className="text-sm hover:text-white transition-colors">Ask CivicGuide AI</Link></li>
              <li><Link to="/auth" className="text-sm hover:text-white transition-colors">Sign In / Register</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-slate-800 text-sm text-slate-500 text-center flex flex-col md:flex-row justify-between items-center">
          <p>&copy; {new Date().getFullYear()} VoteIQ. All rights reserved.</p>
          <div className="mt-4 md:mt-0 space-x-4">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
