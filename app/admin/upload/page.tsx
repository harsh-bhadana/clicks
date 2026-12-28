import { getImages } from "../../lib/images";
import { isAdminAuthorized } from "../../lib/adminAuth";
import UploadClient from "./UploadClient";

export const revalidate = 0; // Dynamic rendering for upload

export default async function UploadPage() {
    if (!(await isAdminAuthorized())) {
        return null;
    }

    // Fetch current images only for authenticated sessions
    const initialImages = await getImages();

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-purple-500/20">
            <UploadClient initialImages={initialImages} />
        </main>
    );
}
