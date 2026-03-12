import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAewq8P3jqEQIqtCpX3E3uihB7Ch4afnE4",
  authDomain: "name1-name2-dd3f8.firebaseapp.com",
  projectId: "name1-name2-dd3f8",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkUsers() {
  const usersSnapshot = await getDocs(collection(db, 'users'));
  console.log("Users in Firestore:");
  usersSnapshot.forEach((doc) => {
    console.log(`${doc.id} => ${JSON.stringify(doc.data())}`);
  });
  process.exit(0);
}

checkUsers().catch(console.error);
