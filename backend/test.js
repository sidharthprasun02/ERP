const test = require("node:test");
const assert = require("node:assert/strict");
const demo = require("./demo");
test("API roles and session checks",async t=>{
  const password="test-password";
  const server=demo(password).listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await new Promise(resolve=>server.once("listening",resolve));
  async function call(path,status,token,data,method=data?"POST":"GET") {
    const r=await fetch("http://127.0.0.1:"+server.address().port+path,{
      method,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify(data)
    });
    assert.equal(r.status,status,path);
    return r.json();
  }
  await call("/me",401,"invalid");
  const user={username:"newstudent",email:"new@example.org",mobNo:"1234567890",password};
  await call("/signup",403,null,{...user,role:"admin"});
  const s=await call("/signup",200,null,user);
  assert.equal(s.role,"student");
  await call("/signup",409,null,user);
  await call("/login",401,null,{...user,role:"faculty"});
  await call("/users",403,s.token);
  await call("/notices",403,s.token,{body:"test"});
  const login=role=>call("/login",200,null,{role,password,username:role+"_demo"});
  const f=await login("faculty"), a=await login("admin");
  await call("/notices",201,f.token,{body:"test"});
  assert.equal((await call("/notices",200,s.token))[0].body,"test");
  await call("/users",403,f.token);
  await call("/users",200,a.token);
  await call("/users/newstudent",400,a.token,{role:"admin"},"PATCH");
  await call("/users/faculty_demo",200,a.token,{role:"student"},"PATCH");
  await call("/notices",403,f.token,{body:"test"});
});
