import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";

const LeaderboardLink = async () => {
  const session = await getSession();
  return (
    <div className="flex items-center">
      {!session || !session.user ? (
        <>
        </>
      ) : (
        <>
          <Link href={"/leaderboard"}>Leaderboard</Link>
        </>
      )}
    </div>
  );
};

export default LeaderboardLink;
