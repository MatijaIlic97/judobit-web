import { getSession } from "@/lib/session"
import Link from "next/link";

const TrainingsLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/trainings"}>Trainings</Link>
                </>
            )}
        </div>
    );
}

export default TrainingsLink;