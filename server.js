const express = require('express');
const cors = require('cors');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT);

initializeApp({
    credential: cert(serviceAccount)
});

const db = getFirestore();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/expenses', async (req, res) => {
    const { uid } = req.query;
    const snapshot = await db.collection('expenses').where('uid', '==', uid).get();
    const expenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(expenses);
});

app.post('/expenses', async (req, res) => {
    const expense = req.body;
    const docRef = await db.collection('expenses').add(expense);
    res.json({ id: docRef.id, ...expense });
});

app.delete('/expenses/:id', async (req, res) => {
    await db.collection('expenses').doc(req.params.id).delete();
    res.json({ message: 'Deleted' });
});

app.listen(5000, () => {
    console.log('Server running on port 5000');
});