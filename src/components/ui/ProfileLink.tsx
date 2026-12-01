import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";

const ProfileLink = async () => {
  const session = await getSession();
  return (
    <div className="flex items-center">
      {!session || !session.user ? (
        <></>
      ) : (
        <>
          <Link href={"/profile"}>My Profile</Link>
        </>
      )}
    </div>
  );
};

export default ProfileLink;
