import { getSession } from "@/lib/session"
import Link from "next/link";

const CheckInsLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/trainings/checkins"}>Check-Ins</Link>
                </>
            )}
        </div>
    );
}

export default CheckInsLink;
