import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldX, Home } from "lucide-react";

export const metadata: Metadata = {
  title: "Unauthorized - Constructa ERP",
  description: "You don't have permission to access this page",
};

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
            <ShieldX className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>

          <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
            Access Denied
          </h2>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            You don't have the required permissions to access this page.
            Please contact your administrator if you think this is an error.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <Button asChild className="w-full">
            <Link href="/dashboard">
              <Home className="h-4 w-4 mr-2" />
              Return to Dashboard
            </Link>
          </Button>

          <Button variant="outline" asChild className="w-full">
            <Link href="/">
              Go to Homepage
            </Link>
          </Button>
        </div>

        <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            If you need assistance, please contact your system administrator.
          </p>
        </div>
      </div>
    </div>
  );
}