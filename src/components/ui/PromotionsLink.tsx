import { getSession } from "@/lib/session"
import Link from "next/link";

const PromotionsLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/promotions"}>Promotions</Link>
                </>
            )}
        </div>
    );
}

export default PromotionsLink;