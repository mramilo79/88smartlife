import { Info } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 md:p-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Info size={24} />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              About Us
            </h1>
          </div>
          
          <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-6">
            <p>
              Welcome to <strong>88 Smart Life</strong>, a platform born from a simple yet powerful mission: to support the hardworking educators who shape our future. 
              Inspired by my wife, who is a teacher herself, I witnessed firsthand the long hours and dedication required in the classroom. 
              My goal is to provide sophisticated, easy-to-use computer tools and mobile applications that simplify daily teaching tasks, 
              giving teachers more time to focus on what truly matters—their students.
            </p>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Our Mission</h2>
            <p>
              Based in <strong>Pasig City, Philippines</strong>, I personally develop and own all the Windows and Android applications 
              available on this website. These tools are designed to streamline grading, lesson planning, and classroom organization. 
              I am committed to keeping these resources <strong>100% free</strong> for all teachers to download and use.
            </p>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Support Our Work</h2>
            <p>
              While all our apps are free, maintaining and developing new tools requires time and resources. If you find these 
              applications helpful in your teaching life, I humbly ask for your support. A small donation can go a long way in 
              helping us continue to provide and improve these useful tools for the global teaching community.
            </p>
            
            <div className="mt-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl border border-yellow-100 dark:border-yellow-800 text-center">
              <h3 className="text-lg font-bold text-yellow-800 dark:text-yellow-400 mb-2">Want to support 88 Smart Life?</h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-4">Your contributions help us keep the servers running and the apps free!</p>
              <button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-full transition-colors shadow-md">
                Support via Donation
              </button>
            </div>
            <p>
              We develop and curate a collection of:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Windows Applications:</strong> Desktop tools designed to streamline grading, lesson planning, and classroom management.</li>
              <li><strong>Android APKs:</strong> Mobile apps that allow teachers to stay organized and productive on the go.</li>
              <li><strong>Video Tutorials:</strong> Comprehensive guides to help you maximize the potential of every tool we offer.</li>
            </ul>
            
            <p className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 text-sm italic">
              <strong>Safety & Disclaimer:</strong> All applications provided on 88 Smart Life are thoroughly scanned and verified to be clean, safe, and free from malicious software. Users are permitted to download, use, and distribute these tools for educational purposes. However, please be advised that all software is provided "as is" without any express or implied warranties. Users assume all responsibility and risk associated with the installation and use of these applications.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
