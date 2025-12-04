const express = require('express')
const sendSmsHandlerAsync = require('./sendSmsHandlerAsync')
const axios = require('axios');
const redis = require('redis');
const cors = require('cors');
const cron = require('node-cron');

const fileUpload = require('express-fileupload');
const uploadOpts ={
    useTempFiles : true,
    tempFileDir: '/tmp/'
}
const XLSX = require('xlsx')
const fs = require('fs')

const app = express();

const localurl = 'http://localhost:8888/AmalitechData/updatedata.php';
const liveurl = 'https://tvet.amalitech.org/registration/updatedata.php';
const usedurl = liveurl;

app.use(cors());
// Create a Redis client
const client = redis.createClient({
    url: 'redis://127.0.0.1:6379' // Adjust if your Redis is running on a different host or port
  });
  
// Connect to Redis
client.connect()
.then(() => console.log('Connected to Redis'))
.catch(err => console.error('Redis connection error:', err));
  
app.use(express.json())

// Define the cron job to run at 23:30 every day
cron.schedule('30 23 * * *', async () => { // Runs every day at 23:30
    try {
      console.log("Running cron job to generate dashboard summary at 23:30...");
      const response = await axios.get('http://localhost:3030/generatedashboardsummary');
      console.log("Dashboard summary generated:", response.data);
    } catch (error) {
      console.error("Error generating dashboard summary:", error.message);
    }
  });



app.get('/', (req, res)=>{
    res.send('working')
})
app.post('/createaccounts', fileUpload(uploadOpts), async(req, res)=>{
    try {
        const {excel} = req.files 
        if(excel.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){
            return res.status(400).json({msg: 'File is invalid'})
            fs.unlink(excel.tempFilePath)
        }

        const workbook = await XLSX.readFile(excel.tempFilePath)
        const sheetName = workbook.SheetNames[0]
        const data = await XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        
        fs.writeFile("./teacheraccounts.json", JSON.stringify(data), err => {
            if (err) console.log("Error writing file:", err);
            });
        let allSentTeachers = 0;
        for(let i = 0; i<=0; i++){
            allSentTeachers ++;
            //console.log(data[i])
            const firstname = data[i].firstname
            const teacherPhone = '0'+data[i].phone1//'0784848236'//
            const username = data[i].username
            const password =data[i].password
            const mt = data[i].group1
            const mtname = mt.substring(3)
            const mtphone = '0'+data[i].MT_Phone
            const sentsms = await sendcredentials(firstname, teacherPhone, username, password, mtname, mtphone)
           
           console.log(sentsms)
        }
        console.log(allSentTeachers+' at :'+2*allSentTeachers)
        return res.status(201).json({
            msg: "Account Created succesfuly!",
            data: data
        })
    } catch (error) {
       console.log(error)
       return res.status(500).json({
        msg: "Something went wrong, please try again?"
    })
    }
} )

app.post('/updateusers', fileUpload(uploadOpts), async(req, res)=>{
    try {
        const {action,updating} = req.body
        const {excel} = req.files 
        if(excel.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){
            return res.status(400).json({msg: 'File is invalid'})
            fs.unlink(excel.tempFilePath)
        }

        const workbook = await XLSX.readFile(excel.tempFilePath)
        const sheetName = workbook.SheetNames[0]
        const data = await XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        
        
        fs.writeFile("./data/userdata.json", JSON.stringify(data), err => {
            if (err) console.log("Error writing file:", err);
            });
        let allSentTeachers = 0;
        let sentdata = []
        data.forEach(item => {
            if(item.phone1 !== undefined && item.phone1 !== "" && item.profile_field_School !==undefined && item.profile_field_School !=="")
            {
                allSentTeachers ++;
                let teacherPhone = item.phone1;
                if((item.phone1).length>10){teacherPhone = '0'+item.phone1}//'0784848236'//
                const username = item.username
                const school = item.profile_field_School
                const nid = item.profile_field_NID
                const email = item.email
                //if(allSentTeachers<3){
                    sentdata.push({username,email,nid,teacherPhone,school})
                //}
                
            }
        });

        console.log({"Updated data":allSentTeachers})
        const APIdata = {"action":action,"updating":updating,"data":sentdata}
        results = await updateteacherinfo(APIdata)
        return res.status(201).json({msg:"updated data", results:results})
    } catch (error) {
       console.log(error)
       return res.status(500).json({
        msg: "Something went wrong, please try again?"
    })
    }
} )

app.post('/updateschools', fileUpload(uploadOpts), async(req, res)=>{
    try {
        const {action,updating} = req.body
        const {excel} = req.files 
        if(excel.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){
            return res.status(400).json({msg: 'File is invalid'})
            fs.unlink(excel.tempFilePath)
        }

        const workbook = await XLSX.readFile(excel.tempFilePath)
        const sheetName = workbook.SheetNames[0]
        const data = await XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        
        
        fs.writeFile("./data/schooldata.json", JSON.stringify(data), err => {
            if (err) console.log("Error writing file:", err);
            });
        let apiResponse = []

        console.log('about to loop');
        for (let i = 0; i < data.length; i++) {
            
            const item = data[i];
            const oldSchool = item.wrong_schools;
            const newSchool = item.correct_schools;
            
            
            if(newSchool !== undefined && newSchool !== ""){
                setTimeout(() => {
                    let data1 = JSON.stringify({
                        "action": "correct_school",
                        "old": oldSchool,
                        "new": newSchool
                    });

                    let config = {
                        method: 'post',
                        maxBodyLength: Infinity,
                        url: usedurl,
                        headers: { 
                            'Content-Type': 'application/json'
                        },
                        data : data1
                    };

                    axios.request(config)
                        .then((response) => {
                            apiResponse.push({'Data' :response.data});
                            console.log(JSON.stringify({"iteration":i,"response:": response.data}));
                            
                        })
                        .catch((error) => {
                        console.log(error);
                        });
                }, i * 500); // i * 2000ms delay
            }
                
        };
        return res.status(201).json({msg:"api response", response:apiResponse})

    } catch (error) {
       console.log(error)
       return res.status(500).json({
        msg: "Something went wrong, please try again?"
    })
    }
} )


app.get('/getteacherinfo/:teacherphone', async(req, res)=>{
    let {teacherphone} = req.params
    const phonelnt = teacherphone.length
    if(phonelnt === 9){teacherphone = teacherphone}
    else if(phonelnt === 10){teacherphone = teacherphone.substring(1)}
    else if(phonelnt === 12){teacherphone = teacherphone.substring(3)}
    else if(phonelnt === 13){teacherphone = teacherphone.substring(4)}
    else {return res.status(400).json({msg: "error", error: "teacher phone number not well formated, please add a 10 digit number. eg: 078........"})}
    try {
        fs.readFile("./teacheraccounts.json", "utf8", async (err, jsonString) => {
            if (err) {
              console.log("File read failed:", err);
              return;
            }
            const teacherdata = JSON.parse(jsonString)
            const result = teacherdata.find(element => element.phone1 == teacherphone);
            if(result){
                const {firstname, phone1, username, password, group1, MT_Phone} = result
                const teacherPhone = '0'+phone1
                const mtname = group1.substring(3)
                const mtphone = '0'+MT_Phone
                
                return res.status(201).json({
                    msg:"I got the info",
                    data: {firstname, teacherPhone, username, password, mtname, mtphone},
                    foundTeacher: result
                })
            }
          });
        
    } catch (error) {
        return res.status(500).json(error)
    }
   
})

app.post('/resendcredentials', async(req, res)=>{
    const {firstname, teacherPhone, username, password, mtname, mtphone} = req.body
    try {
        const sentsms = await sendcredentials(firstname, teacherPhone, username, password, mtname, mtphone)
        console.log(sentsms)
        return res.status(201).json({
            msg:"Account resent",
            sentsms: sentsms,
        })
    } catch (error) {
        return res.status(201).json({
            msg:"Something went wrong",error
        }) 
    }
    
})

app.get('/cleanthedb/:starting', async(req, res)=>{
    const {starting} = req.params
    let questionId = starting
    let counts = 0
    for(let i = 0; i<=50; i++){
        counts++
        //console.log('before'+i+'questionId:'+questionId)
        const questionIdTodelete = questionId -i
        //console.log('after:'+i+'questionId:'+questionIdTodelete)
        let config = {
            method: 'delete',
            maxBodyLength: Infinity,
            url: 'http://localhost:3000/api/psy/question-bank-questions/'+questionIdTodelete,
            headers: { 
              'Cookie': 'auth-token=eyJ0b2tlbiI6ImV5SmhiR2NpT2lKSVV6STFOaUlzSW5SNWNDSTZJa3BYVkNKOS5leUpqYjIxd2NtVnpjMVJ2YTJWdUlqb2laVXA1YkZVd01YWnVSVUZOTDFOMVNWVjVkSFJMY0hCcVZIRlZjMkZhUlVOSEwwVlNTMkZ2Y1U1QmRXMXpWRlJOYjBwc2FFVTNWR0V2TVRkNlZHUk9SRVV6VmxBck5UWm1hbG92ZEU5a2RGa3lhbVV5Y3k5NmMyNVJNVEYzTWxWSVJVWkNSWFJLZWpORVJVNVBjMmhLVDFnM1FuQlZTRGxUZW5sU2MyeExlRUZoTlZORFkxZ3JWV3BRYjB0c1ZGbFNjVFJHZVZORFpYZG1RVU5HUmxGS1ZuSkNhbGh6VEU5c1lWaEpUbWhSU1hwS05qRk5SR2s0VGt0MFFucHdSVlJPYW1oNlUxb3pia3hEYVU5V01qVnZiaXM0WVc5c2RYQm5SMkpZTVVWa1UzTnFZaXRIWlZsWE5sbFFkMUpIVEVodWVUZzNWM2RMUlhkVlVISkRiMDlyVXpaSGRqQTFkWHB5ZUdaaFZqZzViRm93VlZKa09YZzFRakZVYURSd1NHSlBkSFZrUjNWbGREVm1jRXhyYzJVdlJsZGFRMGRtY0ZSdE5GZEhaak5tYkhwVWVIUlNhM05oV213eVlYZ3ZNRzlUU2t4dE4wUTBUbTluTVUwdlUyWk5jemhsVDFKMU9IbE1jVVZGV1N0MllWQTRLM1JXV0dJeWFHWlNaM012T1hOelUxWnRhSEJQYUhGVmIySkNOMU5IVGpOVFdEbG1VbEJVYVRseFduZFliMHRaT0VWS2FIbG9VVWM1VmxwemNreDFNbmxRU0hkcmNFRnVZa0ZCYVRSdVUzVnRUa2d5VTNKeWR6bFVUMUl3Y0haQ1duRm9hak0wZWxWeFQyaDJZM2RaVWxGcmRrUTBlVE5OU0hnMVowOU5MMjVWVEhoS1NrSjFOR3AxZHpsUlVsSTVMMEpSV2xaU01GRTVOWHBLYTFJdlZVSk5lbEEwWkhaVGNtSk9Xazl6VUdKdVdFZzBVVkk0TjIxalFXRTJkeTlUV21ocVFUbHFSVVJHVG0xNmQzZHpSREEyVlZjMGFtRk1VWGxMV0N0T1NVUlVUM1JZY0U1U01EZ3hOMVZvYUVacWVVMW5URGhvYnpWRmRqZElUbWRLT1hGNWFrVXpTWFZRTHpobE1qTmhheTgzVjJSNU1qaHBjMFpxUVNJc0ltbGhkQ0k2TVRjeU1UWTVNalU1TkN3aVpYaHdJam94TnpJeE5qa3pORGswZlEubTJyX21TRXRrMEUzbVpBRVZnb0lGNDZPNzFZYTBETVgxS0pub3hpLVhqcyJ9; auth-token.sig=TZx35Mug_VCCP4Rm3Zrhpii7Vt8'
            }
          };
          
          await axios.request(config)
          .then((response) => {

            console.log(JSON.stringify(response.data)+'/'+questionIdTodelete);
          })
          .catch((error) => {
            console.log(error);
          });

    }
    res.send('we are done cleaning ('+counts+')');
})

app.get('/generatedashboardsummary', async (req, res) => {
    try {
        const currentdate = new Date().getTime();

        // Fetch the existing summary from Redis
        const data = await client.get('summary2');
        let previousArray = [];

        // Parse existing data if it exists
        if (data) {
            previousArray = JSON.parse(data);
        }

        // Fetch new summaries
        const bdtResult = await getsummaries({"action": "get_progress", "courseId": "15"});
        const etResult = await getsummaries({"action": "get_progress", "courseId": "14"});

        // Create the new summary object
        const newSummary = {
            currentdate,
            bdtSummary: bdtResult,
            etSummary: etResult
        };

        // Push the new summary into the existing array
        //previousArray.pop();
        previousArray.push(newSummary);

        // Set the updated array back into Redis
        await client.set('summary2', JSON.stringify(previousArray));

        res.send('JSON array stored successfully');
    } catch (error) {
        console.error("Error storing JSON:", error);
        res.status(500).send('Error storing JSON: ' + error.message);
    }
});

// Sample route to retrieve JSON array from Redis
app.get('/getdashboardsummary', async (req, res) => {
    try {
      const data = await client.get('summary2'); // Get the string from Redis
      if (data) {
        const jsonArray = JSON.parse(data); // Parse the JSON string back to an object
        res.json(jsonArray); // Send the JSON array back in the response
      } else {
        res.send('No data found');
      }
    } catch (error) {
      res.status(500).send('Error retrieving JSON: ' + error.message);
    }
  });

  app.listen(3030, '0.0.0.0', () => console.log('Server running on port 3030'));

const sendcredentials = async(firstname, teacherPhone, username, password, mtname, mtphone)=>{
    const sms =  `Dear, `+firstname+`! Bellow are your Amalitech credentials (-link: https://tvet.amalitech.org/ -username: `+username+`, -Password: `+password+` ); If you have any questions, please reach out to your Master trainer `+mtname+` at: `+mtphone+'.'
    const messageSent = await sendSmsHandlerAsync(teacherPhone, sms);
    let results = 'no message..'
     if(messageSent.success === true){
         results = messageSent.details[0].message
     }
     else{
         results = 'Credentails not sent';
     }
    return results

}

const updateteacherinfo = async(datas)=>{
    let data = JSON.stringify(datas);
    let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: 'http://localhost/AmalitechData/updatedata.php',
    //url: 'https://tvet.amalitech.org/registration/updatedata.php',
    headers: { 
        'Content-Type': 'application/json'
    },
    data : data
    };

    axios.request(config)
    .then((response) => {
        console.log(JSON.stringify(response.data));
    })
    .catch((error) => {
        console.log(error);
    });

}

const getsummaries = async (datas) => {
    let data = JSON.stringify(datas);
    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: usedurl,
        headers: { 
            'Content-Type': 'application/json'
        },
        data: data
    };

    try {
        const response = await axios.request(config);
        const apidata = response.data;
        const averageCompletionRate = await calculateAverage(apidata, 'completion_rate');
        const averageFinalGrade = await calculateAverage(apidata, 'final_grade');
        const topGradesDistricts = await getTheTop(apidata, "district", "final_grade");
        const topGradesSchools = await getTheTop(apidata, "school", "final_grade");
        const topGradesMasterTrainers = await getTheTop(apidata, "group_name", "final_grade");
        const topGradesTeachers = await getTheTop(apidata, "firstname", "final_grade");
        const topCompletionDistricts = await getTheTop(apidata, "district", "completion_rate");
        const topCompletionSchools = await getTheTop(apidata, "school", "completion_rate");
        const topCompletionMasterTrainers = await getTheTop(apidata, "group_name", "completion_rate");
        const topCompletionTeachers = await getTheTop(apidata, "firstname", "completion_rate");
        const resultstoreturn = 
        {
            "Trainees":apidata.length,
            "AverageCompetionRate":averageCompletionRate,
            "AverageFinalGrade":averageFinalGrade,
            "TopGradesDistricts":topGradesDistricts,
            "TopGradesSchools":topGradesSchools,
            "TopGradesMasterTrainers":topGradesMasterTrainers,
            "TopGradesTeachers":topGradesTeachers,
            "TopCompletionDistricts":topCompletionDistricts,
            "TopCompletionSchools":topCompletionSchools,
            "TopCompletionMasterTrainers":topCompletionMasterTrainers,
            "TopCompletionTeachers":topCompletionTeachers,
        }
        return resultstoreturn;
    } catch (error) {
        console.log(error);
        throw error; // Re-throw the error to be handled by the caller
    }
};

const calculateAverage = async(data, field)=> {
    if (!Array.isArray(data) || data.length === 0) {
        return 0;
    }

    const total = data.reduce((acc, user) => {
        const value = user[field];
        const rate = value.includes('%') ? parseFloat(value.replace('%', '')) : parseFloat(value);
        return acc + rate;
    }, 0);

     const average = total / data.length;
     return average.toFixed(2)
}


const getTheTop = async (data, groupField, valueField) => {
    // Create an object to hold total values and counts for each group
    const groupValues = {};

    // Iterate through each user object in the data array
    data.forEach(user => {
        const group = user[groupField];
        let value = user[valueField];

        // Convert value to a number
        if (typeof value === 'string' && value.includes('%')) {
            value = parseFloat(value.replace('%', ''));
        } else {
            value = parseFloat(value);
        }

        // If the group doesn't exist in the object, initialize it
        if (!groupValues[group]) {
            groupValues[group] = { total: 0, count: 0 };
        }

        // Accumulate total values and count for the group
        groupValues[group].total += value;
        groupValues[group].count += 1;
    });

    // Create an array to hold groups with their average values
    const averageValues = Object.entries(groupValues).map(([group, { total, count }]) => ({
        group,
        average: (total / count).toFixed(2)
    }));

    // Sort the groups by average value in descending order and get the top 10
    const topGroups = averageValues
        // .sort((a, b) => b.average - a.average)
        // .slice(0, 10);

    return topGroups;
};
