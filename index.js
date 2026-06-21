const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const POSTS_FILE = 'posts.json';

function readPosts() {
  const data = fs.readFileSync(POSTS_FILE, 'utf-8');
  return JSON.parse(data);
}

function writePosts(posts) {
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage: storage });

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
app.use(express.urlencoded({ extended: true }));

app.get('/api/posts', (req, res) => {
  const posts = readPosts();
  res.json(posts.reverse());
});

app.post('/upload', upload.single('audio'), (req, res) => {
  const posts = readPosts();

  const newPost = {
    id: Date.now(),
    username: req.body.anonymous === 'on' ? 'مجهول' : (req.body.username || 'مستخدم'),
    caption: req.body.caption || '',
    filename: req.file.filename,
    date: new Date().toISOString()
  };

  posts.push(newPost);
  writePosts(posts);

  res.redirect('/');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
