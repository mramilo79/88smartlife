import { FileText } from 'lucide-react';

export function Terms() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 md:p-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <FileText size={24} />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Terms of Service
            </h1>
          </div>
          
          <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-6">
            <p>Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing and using 88 Smart Life, you accept and agree to be bound by the terms and provision of this agreement.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">2. Use License</h2>
            <p>
              Permission is granted to download and use the applications on 88 Smart Life for personal, educational, and non-commercial purposes. You are encouraged to distribute these tools to other educators who may find them useful.
            </p>
            <p>Under this license you may not:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>sell or rent the materials for profit;</li>
              <li>attempt to decompile or reverse engineer any software contained on 88 Smart Life's website;</li>
              <li>remove any copyright or other proprietary notations from the materials; or</li>
              <li>use the materials for any malicious or illegal activities.</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">3. Disclaimer & Safety</h2>
            <p>
              The materials on 88 Smart Life's website are provided on an 'as is' basis. While I personally verify that all software I develop is clean, safe, and free from malicious code, 88 Smart Life makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
            </p>
            <p>
              Users assume all responsibility and risk associated with the installation and use of these applications. I am not liable for any data loss or system issues that may arise from the use of these tools.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">4. Donations</h2>
            <p>
              All applications are provided for free. If you wish to support the continued development and maintenance of this website, you may choose to make a small donation. Donations are voluntary and do not grant any additional rights or warranties beyond those stated in these terms.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">4. Limitations</h2>
            <p>
              In no event shall 88 Smart Life or its suppliers be liable for any damages (including, without limitation, 
              damages for loss of data or profit, or due to business interruption) arising out of the use or inability to 
              use the materials on 88 Smart Life's website.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">5. Revisions and Errata</h2>
            <p>
              The materials appearing on 88 Smart Life's website could include technical, typographical, or photographic errors. 
              88 Smart Life does not warrant that any of the materials on its website are accurate, complete or current. 
              88 Smart Life may make changes to the materials contained on its website at any time without notice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
