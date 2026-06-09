const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// O seu MongoDB já está configurado aqui
const MONGO_URI = "mongodb://admin:wiki12345@ac-kqitcbe-shard-00-00.rjphkuy.mongodb.net:27017,ac-kqitcbe-shard-00-01.rjphkuy.mongodb.net:27017,ac-kqitcbe-shard-00-02.rjphkuy.mongodb.net:27017/?ssl=true&replicaSet=atlas-7nguvd-shard-0&authSource=admin&appName=Cluster-Wiki-Manutencao"; 

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado ao MongoDB com Sucesso!'))
    .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

const UserSchema = new mongoose.Schema({
    name: String,
    role: String,
    jogos: Object
});
const User = mongoose.model('User', UserSchema);

// ROTA 1: Login apenas com Nome Completo (sem PIN)
app.post('/login', async (req, res) => {
    const { name } = req.body;
    let user = await User.findOne({ name });
    
    // Se a pessoa não existe no banco, cria o perfil dela automaticamente
    if (!user) {
        user = await User.create({ name, role: "player", jogos: {} });
    }
    res.json({ success: true, user });
});

app.get('/palpites/:name', async (req, res) => {
    const user = await User.findOne({ name: req.params.name });
    res.json(user ? user.jogos : {});
});

app.post('/salvar', async (req, res) => {
    const { name, jogos } = req.body;
    await User.updateOne({ name }, { $set: { jogos } });
    res.json({ success: true });
});

app.get('/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
});

app.listen(3000, () => console.log('Servidor do Bolão a correr na porta 3000!'));