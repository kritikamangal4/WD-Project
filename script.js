window.onload = function(){

let isLogin = localStorage.getItem("login");

if(isLogin){
    document.getElementById("profile").style.display = "block";
    document.getElementById("loginBtn").style.display = "none";

    let email = localStorage.getItem("email");

    if(email){
        let firstLetter = email.charAt(0).toUpperCase();
        document.getElementById("profileLetter").innerText = firstLetter;
    }
}

// logout
document.getElementById("profileLetter").onclick = function(){
    if(confirm("Logout?")){
        localStorage.removeItem("login");
        window.location.href="login.html";
    }
}

}