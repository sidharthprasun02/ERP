const {randomBytes,randomUUID} = require("crypto");
const bcrypt = require("bcryptjs");
const createApp = require("./app");

function demo(password) {
  const users = ["student","faculty","admin"].map(role => ({
    username:role+"_demo",role,_id:randomUUID(),password:bcrypt.hashSync(password,10)
  }));
  const notices = [{_id:randomUUID(),author:"faculty_demo",createdAt:new Date(),
    body:"Welcome to Campus OS. Find your timetable, attendance and assignments under Academics."}];
  const store = {
    ready:()=>true,
    find:name=>users.find(u=>u.username===name),
    get:id=>users.find(u=>u._id===id),
    list:()=>users,
    create(data) {
      if(users.some(u=>u.username===data.username || u.email===data.email || u.mobNo===data.mobNo))
        throw Object.assign(new Error(),{code:11000});
      const user = {...data,_id:randomUUID()};
      users.push(user);
      return user;
    },
    change(name,role) {
      const user = users.find(u=>u.username===name && u.role!=="admin");
      if(user) user.role=role;
      return user;
    },
    notices:()=>notices.slice(0,30),
    post(data) {
      notices.unshift({...data,createdAt:new Date(),_id:randomUUID()});
      return notices[0];
    }
  };
  return createApp(store,randomBytes(32).toString("hex"),"http://127.0.0.1:5173,http://localhost:5173");
}
module.exports=demo;
if(require.main===module) {
  if(process.env.RENDER || process.env.NODE_ENV==="production") throw Error("Local demo only");
  const password=randomBytes(9).toString("hex");
  demo(password).listen(8081,"127.0.0.1",()=>console.log("Local demo password",password));
}
