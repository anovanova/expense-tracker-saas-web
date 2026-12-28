import { jwtDecode } from "@/app/lib/jwtDecode";
import { fetchWithAuth } from "@/app/lib/api";
import Profile from "./profile";

export default async function ProfilePage() {
  const { userId } = await jwtDecode();

  const data = await fetchWithAuth(`/users/${userId}`);
  const userData = await data.json();

  return (
    <div className="h-full">
      <Profile
        avatar_url={userData.avatar_url}
        email={userData.email}
        name={userData.name}
      />
    </div>
  );
}
