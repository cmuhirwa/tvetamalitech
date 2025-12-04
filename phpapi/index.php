<?php
// Display all PHP errors (see changelog)
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);

// Log script start
error_log("=== PHP Script Started ===");
error_log("Request Method: " . $_SERVER['REQUEST_METHOD']);
error_log("Request URI: " . $_SERVER['REQUEST_URI']);
error_log("Query String: " . ($_SERVER['QUERY_STRING'] ?? 'NONE'));

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

// Dependencies (commented out for now)
// require 'vendor/autoload.php';
// use PhpOffice\PhpSpreadsheet\IOFactory;

// Check if the request method is POST
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    error_log("Processing POST request");
    $data = json_decode(file_get_contents('php://input'), true);
    
    // CONNECT TO THE DB AND LOOP THE DATA
    try {
        error_log("Attempting database connection for POST request");
        $pdo_options[PDO::ATTR_ERRMODE] = PDO::ERRMODE_EXCEPTION;
        // Update these credentials and hostname for remote deployment as needed
        // For MAMP, typically use 'root' with 'root' password or check your MAMP settings
        $db = new PDO('mysql:host=localhost;dbname=moodle', 'root', 'root', $pdo_options);
        error_log("Database connection successful for POST");
        $results = [];
        
        // Loop through the PHP array and echo each object
        if($data['action']=='checkuser'){ foreach ($data['data'] as $item) { $resultItem = getUser($item['username'], $db); 
                array_push($results, $resultItem);
            }
        }
        elseif($data['action']=='updateuser'){ foreach ($data['data'] as $item) { $resultItem = updateUser($item['username'], 
                $data['updating'], $item['itemtoupdate'], $db); array_push($results, $resultItem);
            }
        }
        elseif($data['action']=='getenrollmentcounts'){ $results = get_enrollments($data['courseId'], $db);
        }elseif($data['action']=='get_grades'){
            $results = get_grades($data['courseId'], $db);
        }elseif($data['action']=='get_progress'){
            $results = get_progress($data['courseId'], $db);
        }elseif($data['action']=='correct_school'){
            $results = correct_school_typo($data['old'], $data['new'], $db);
        }elseif($data['action']=='correct_district'){
            $results = correct_district_typo($data['old'], $data['new'], $db);
        }elseif($data['action']=='grade_report'){
            $results = grade_report($data['courseId'], $db);
        }
        elseif($data['action']=='get_modules_completion'){ $results = modules_report($data['courseId'], $data['userId'], $db);
        }elseif($data['action']=='update_dsf'){
            foreach ($data['data'] as $item) { $resultItem = update_dsf($item['email'], $data['nid'], $item['phone'], $db); 
                array_push($results, $resultItem);
            }
        }elseif ($data['action'] == 'check_signature') {
            $filename = $data['data']['filename']; $filepath = "./signatures/" . $filename; if (file_exists($filepath)) { 
                $imageData = base64_encode(file_get_contents($filepath)); $results[] = [
                    "status" => "found", "image" => "data:image/png;base64," . $imageData ];
            } else {
                $results[] = ["status" => "not_found"];
            }
        }elseif ($data['action'] == 'upload_signature') {
            $signature = $data['data']['signature'];
            // $index = $data['data']['index']; // Optional Save the base64 string to a file (you can customize path/filename)
            $decoded = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $signature)); $filename = 
            $data['data']['filename']; file_put_contents("./signatures/$filename", $decoded); $results = ["status" => "success", 
            "filename" => $filename];
        }elseif ($data['action'] == 'verifyCertificate'){
            $results = verifyCertificate($data['nid'], $data['courseId'], $db);
        }elseif ($data['action'] == 'get_course_users'){
            $results = get_course_users($data['courseId'], $db);
        }elseif ($data['action'] == 'get_users_info_from_excel' && isset($_FILES['file'])) {
            $results = get_users_info_from_excel($_FILES['file']['tmp_name'], $db, $data['lookupField']);
        }
        
        header("Content-Type: application/json"); echo json_encode($results, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    
    } catch (Exception $e) {
        error_log("POST request error: " . $e->getMessage());
        header("Content-Type: application/json");
        echo json_encode([
            "error" => true,
            "message" => "Error: " . $e->getMessage()
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
    
}
?>
<?php
// Handle GET requests for certificate verification
if ($_SERVER['REQUEST_METHOD'] == 'GET' && isset($_GET['action']) && $_GET['action'] == 'verify_certificate') {
    var_dump("this is a test");
    return;
    // Log the request for debugging
    error_log("=== Certificate verification GET request received ===");
    error_log("Request URI: " . $_SERVER['REQUEST_URI']);
    error_log("Query String: " . $_SERVER['QUERY_STRING']);
    error_log("CourseId: " . (isset($_GET['courseId']) ? $_GET['courseId'] : 'NOT SET'));
    error_log("Email: " . (isset($_GET['email']) ? $_GET['email'] : 'NOT SET'));
    
    try {
        error_log("Attempting database connection for GET request");
        $pdo_options[PDO::ATTR_ERRMODE] = PDO::ERRMODE_EXCEPTION;
        // For MAMP, typically use 'root' with 'root' password or check your MAMP settings
        $db = new PDO('mysql:host=localhost;dbname=moodle', 'root', 'root', $pdo_options);
        error_log("Database connection successful for GET");
        
        // Validate required parameters
        if (!isset($_GET['courseId']) || !isset($_GET['email'])) {
            header("Content-Type: application/json");
            echo json_encode([
                "error" => true,
                "message" => "Missing required parameters: courseId and email are required"
            ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            exit;
        }
        
        $courseId = $_GET['courseId'];
        $email = $_GET['email'];
        
        error_log("Calling verify_certificate function with courseId: $courseId, email: $email");
        $results = verify_certificate($courseId, $email, $db);
        error_log("verify_certificate returned: " . json_encode($results));
        
        header("Content-Type: application/json");
        echo json_encode($results, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        
    } catch (Exception $e) {
        error_log("GET request error: " . $e->getMessage());
        header("Content-Type: application/json");
        echo json_encode([
            "error" => true,
            "message" => "Database error: " . $e->getMessage()
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
    exit;
}

// If we reach here, log what happened
error_log("=== Script reached end without handling request ===");
error_log("Method: " . $_SERVER['REQUEST_METHOD']);
error_log("Action: " . (isset($_GET['action']) ? $_GET['action'] : 'NOT SET'));
?>
<?php
    // GET THE JSON ARRAY CONVERT IT INTO A PHP ARRAY AND LOOP IT
    
    function getUser($username, $db) {
        // get userdataby username
        $statement = " SELECT U.firstname,U.lastname,U.phone1,U.email, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE 
            UID.userid = U.id AND UID.fieldid = 1), 0) AS nid, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid 
            = U.id AND UID.fieldid = 2), 0) AS dob, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = U.id AND 
            UID.fieldid = 3), 0) AS district, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = U.id AND 
            UID.fieldid = 4), 0) AS school, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = U.id AND 
            UID.fieldid = 5), 0) AS wp FROM mdl_user U WHERE U.username = '$username';
        "; try { $statement = $db->query($statement); $result = $statement->fetchAll(\PDO::FETCH_ASSOC); return $result;
        } catch (\Throwable $th) {
            throw new Error($statement);
        }
    }
    function updateUser($username, $updating, $itemtoupdate, $db){ $data = array(); if($updating == 'email'){ $statement = "UPDATE 
            mdl_user SET email = :email WHERE username = :username"; $data = array(
                ':username' => $username, ':email' => $itemtoupdate );
        }
        elseif($updating == 'phone1'){$statement = " START TRANSACTION; -- Update phone1 in mdl_user table UPDATE mdl_user SET 
                phone1 = :phone WHERE username = :username; -- Update data in mdl_user_info_data table UPDATE mdl_user_info_data AS 
                uid JOIN mdl_user AS u ON uid.userid = u.id SET uid.data = :phone WHERE uid.fieldid = 5 AND u.username = :username; 
                COMMIT; "; $data = array(
                    ':username' => $username, ':phone' => $itemtoupdate );
            }
        elseif($updating == 'nid'){ $statement = " UPDATE mdl_user_info_data AS uid JOIN mdl_user AS u ON uid.userid = u.id SET 
                uid.data = :nid WHERE uid.fieldid = 1 AND u.username = :username;";
            $data = array( ':username' => $username, ':nid' => $itemtoupdate );
        }
        elseif($updating == 'school'){ $statement = " UPDATE mdl_user_info_data AS uid JOIN mdl_user AS u ON uid.userid = u.id SET 
                uid.data = :school WHERE uid.fieldid = 4 AND u.username = :username;";
            $data = array( ':username' => $username, ':school' => $itemtoupdate );
        }
        elseif($updating == 'district'){ $statement = " UPDATE mdl_user_info_data AS uid JOIN mdl_user AS u ON uid.userid = u.id 
                SET uid.data = :district WHERE uid.fieldid = 3 AND u.username = :username;";
            $data = array( ':username' => $username, ':district' => $itemtoupdate );
        }
        elseif($updating == 'dsf'){ $statement = " INSERT INTO mdl_user_info_data (userid, fieldid, data) SELECT u.id AS userid, 6 
                AS fieldid, :dsf AS data FROM mdl_user AS u WHERE u.username = :username ON DUPLICATE KEY UPDATE data = 
                VALUES(data);";
            $data = array( ':username' => $username, ':dsf' => $itemtoupdate );
        }
       
        try { $statement = $db->prepare($statement); $statement->execute($data); return $statement->rowCount();
        } catch (\Throwable $th) {
            throw $th;
        }
    }
    function get_enrollments($courseId, $db) { $statement = " SELECT COUNT(u.id) as enrolled_students FROM mdl_user u JOIN 
            mdl_user_enrolments ue ON ue.userid = u.id JOIN mdl_enrol e ON e.id = ue.enrolid JOIN mdl_course c ON c.id = e.courseid 
            JOIN mdl_context ct ON ct.instanceid = c.id AND ct.contextlevel = 50 JOIN mdl_role_assignments ra ON ra.contextid = 
            ct.id AND ra.userid = u.id JOIN mdl_role r ON r.id = ra.roleid WHERE c.id = ? AND r.shortname = 'student';
        "; try { $statement = $db->prepare($statement); $statement->execute(array($courseId)); $results = 
            $statement->fetchAll(\PDO::FETCH_ASSOC); return $results[0]['enrolled_students'];
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        } 
    }
    function get_grades($courseId, $db){ $statement = " SELECT c.id as Course_Id, c.shortname AS shortname, c.fullname AS fullname, 
            u.id AS User_Id, u.firstname AS firstname, u.lastname AS lastname, u.email AS email, COALESCE(ROUND(gg.finalgrade,2),0) 
            as finalgrade FROM mdl_user u INNER JOIN mdl_role_assignments ra ON ra.userid = u.id INNER JOIN mdl_context ct ON ct.id 
            = ra.contextid INNER JOIN mdl_course c ON c.id = ct.instanceid INNER JOIN mdl_role r ON r.id = ra.roleid LEFT JOIN 
            (SELECT
                u.id AS userid,c.id as courseid, g.finalgrade AS finalgrade FROM mdl_user u JOIN mdl_grade_grades g ON g.userid = 
                u.id JOIN mdl_grade_items gi ON g.itemid = gi.id JOIN mdl_course c ON c.id = gi.courseid where gi.itemtype = 
                'course') gg ON gg.userid = u.id and gg.courseid = c.id
            WHERE c.id = ? ORDER BY finalgrade DESC "; try { $statement = $db->prepare($statement); 
            $statement->execute(array($courseId)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    }
    
    function get_completion_status($courseId, $db){ $statement = " SELECT u.id AS user_id, u.firstname, u.lastname, c.id AS 
                        course_id, c.fullname AS course_name, cmc.completionstate AS completion_status, cmc.timemodified AS 
                        completion_date
                    FROM mdl_user u JOIN mdl_role_assignments ra ON ra.userid = u.id JOIN mdl_context ctx ON ctx.id = ra.contextid 
                        AND ctx.contextlevel = 50
                    JOIN mdl_course c ON c.id = ctx.instanceid JOIN mdl_course_modules_completion cmc ON cmc.userid = u.id JOIN 
                        mdl_course_modules cm ON cm.id = cmc.coursemoduleid
                    JOIN mdl_modules m ON m.id = cm.module JOIN mdl_role r ON r.id = ra.roleid WHERE r.shortname = 'student' AND 
                        cm.course = ? AND u.deleted = 0 AND c.visible = 1
                    ORDER BY u.lastname, u.firstname; "; try { $statement = $db->prepare($statement); 
            $statement->execute(array($courseId)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    }
    
    function get_progress($courseId, $db){ $statement = ' SELECT u.id AS user_id, u.username, u.phone1, u.email, u.firstname, 
                    u.lastname, g.name AS group_name, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id 
                    AND UID.fieldid = 1), 0) AS nid, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id 
                    AND UID.fieldid = 3), 0) AS district, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = 
                    u.id AND UID.fieldid = 4), 0) AS school, IFNULL(uid_dsf.data, 0) AS dsf, COALESCE(MAX(gg.finalgrade), 0) AS 
                    final_grade_weight, MAX(gi.grademax) AS grademax, ROUND((COALESCE(MAX(gg.finalgrade), 0) / MAX(gi.grademax)) * 
                    100, 2) AS final_grade
                FROM mdl_user u JOIN mdl_groups_members gm ON gm.userid = u.id JOIN mdl_groups g ON g.id = gm.groupid JOIN 
                    mdl_role_assignments ra ON ra.userid = u.id
                JOIN mdl_context ctx ON ctx.instanceid = g.courseid AND ctx.contextlevel = 50 AND ra.contextid = ctx.id JOIN 
                    mdl_role r ON r.id = ra.roleid AND r.shortname = "student"
                LEFT JOIN mdl_grade_items gi ON gi.courseid = g.courseid AND gi.itemtype = "course" LEFT JOIN mdl_grade_grades gg 
                    ON gg.itemid = gi.id AND gg.userid = u.id
                LEFT JOIN mdl_user_info_data uid_dsf ON uid_dsf.userid = u.id AND uid_dsf.fieldid = 6 WHERE g.courseid = :courseId 
                    AND u.suspended = 0 AND u.deleted = 0 AND g.name NOT IN (\'Swapped accounts\', \'Old accounts\') AND 
                    IFNULL(uid_dsf.data, 0) != 1
                GROUP BY u.id, u.username, u.phone1, u.email, u.firstname, u.lastname, g.name '; try { $statement = 
            $db->prepare($statement); $statement->execute(array(':courseId' => $courseId,)); $grades = 
            $statement->fetchAll(\PDO::FETCH_ASSOC); $completions = get_completion_array($courseId, $db); $results = 
            merge_completion_grades($grades, $completions); return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    }
    // get completion rate to combine on the grades
    function get_completion_array($courseId, $db){ $statement = " SELECT u.id AS user_id, CONCAT(u.firstname, ' ', u.lastname) AS 
                full_name, ROUND((AVG(IFNULL(cmc.completionstate, 0)) * 100),2) AS completion_rate FROM
                    mdl_user u JOIN mdl_role_assignments ra ON u.id = ra.userid JOIN mdl_context ctx ON ra.contextid = ctx.id JOIN 
                    mdl_course_sections cs ON cs.course = ctx.instanceid
                JOIN mdl_course_modules cm ON cs.id = cm.section JOIN mdl_modules m ON cm.module = m.id JOIN mdl_quiz q ON 
                    cm.instance = q.id
                LEFT JOIN mdl_course_modules_completion cmc ON cm.id = cmc.coursemoduleid AND cmc.userid = u.id WHERE cs.course = 
                    :courseId
                    AND ctx.contextlevel = 50 AND ra.roleid = (SELECT id FROM mdl_role WHERE shortname = 'student') AND cs.section 
                    > 0
                    AND m.name = 'quiz' AND cm.module <> ( SELECT id FROM mdl_modules WHERE name = 'h5pactivity' ) AND ( q.name 
                        LIKE '%Preliminary Assessment' OR q.name LIKE '%Assessment' OR q.name LIKE '%Final'
                    ) AND q.name <> 'Final Assessment' GROUP BY u.id ORDER BY `completion_rate` DESC "; try { $statement = 
            $db->prepare($statement); $statement->execute(array(':courseId' => $courseId,)); $results = 
            $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    }
    // Merging completion and grades
    function merge_completion_grades($grades, $completions){
        // Convert array2 to an associative array with user_id as keys for easier lookup
        $completionMap = []; foreach ($completions as $item) { $completionMap[$item['user_id']] = $item['completion_rate'];
        }
        // Merge arrays only if user_id exists in array1
        foreach ($grades as &$user) { $userId = $user['user_id'];
            // Set completion_percentage from array2 if exists, otherwise default to 0
            $user['completion_rate'] = isset($completionMap[$userId]) ? $completionMap[$userId] : "0";
        }
        return $grades;
    }
    
    function grade_report($courseId, $db){ $statement = " SELECT u.id AS user_id, u.username, u.phone1, u.email, u.firstname, 
                    u.lastname, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 1), 
                    0) AS nid, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 3), 0) 
                    AS district, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 4), 
                    0) AS school,ROUND(((COUNT(CASE WHEN ccm.completionstate = 1 THEN 1 END) / COUNT(ccm.coursemoduleid)) * 100),0) 
                    AS completion_rate,
                                    '0' as final_grade , MIN(g.name) AS group_name -- Get the first group name for each user FROM 
                    mdl_user u
                JOIN mdl_course_modules_completion ccm ON u.id = ccm.userid JOIN mdl_course_modules cm ON cm.id = 
                    ccm.coursemoduleid
                LEFT JOIN mdl_groups_members gm ON gm.userid = u.id LEFT JOIN mdl_groups g ON g.id = gm.groupid WHERE cm.course = ?  
                    -- Updated course ID AND gm.groupid IS NOT NULL -- Ensure user is in at least one group AND u.id NOT IN ( -- 
                    Exclude users with roles other than 'student'
                        SELECT ra.userid FROM mdl_role_assignments ra JOIN mdl_role r ON r.id = ra.roleid WHERE r.shortname != 
                        'student'
                    ) GROUP BY u.id HAVING COUNT(gm.groupid) > 0 -- Ensure the group has at least one member ORDER BY 
                    completion_rate DESC; -- Order by completion_rate in descending order;";
            try { $statement = $db->prepare($statement); $statement->execute(array($courseId)); $results = 
                $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
            } catch (\PDOException $e) {
                throw new Error($e->getMessage());
            }
    }
    function modules_report($courseId, $userId, $db){ $statement = " SELECT cm.id AS module_id, cm.course AS course_id, m.name AS 
                    module_type, CASE
                        WHEN m.name = 'quiz' THEN (SELECT q.name FROM mdl_quiz q WHERE q.id = cm.instance) WHEN m.name = 'assign' 
                        THEN (SELECT a.name FROM mdl_assign a WHERE a.id = cm.instance) WHEN m.name = 'forum' THEN (SELECT f.name 
                        FROM mdl_forum f WHERE f.id = cm.instance)
                    END AS module_name, COALESCE( CASE WHEN cmc.completionstate = 1 THEN 'Completed' ELSE 'Not Completed' END, 'Not 
                        Completed'
                    ) AS completion_status FROM mdl_course_modules cm JOIN mdl_modules m ON cm.module = m.id LEFT JOIN 
                mdl_course_modules_completion cmc
                    ON cm.id = cmc.coursemoduleid AND cmc.userid = :userId WHERE cm.course = :courseId HAVING (module_name LIKE '% 
                    - Assessment' OR module_name LIKE '% Assessment') AND module_name NOT LIKE '% - Preliminary Assessment' AND 
                    module_name NOT LIKE 'Final Assessment';
            "; try { $statement = $db->prepare($statement); $statement->execute(array(':courseId' => $courseId, ':userId' => 
            $userId)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
        } catch (\Throwable $th) {
            throw $th;
        }
    }
    function correct_school_typo($oldschool, $newschool, $db){ $statement = " UPDATE mdl_user_info_data AS uid SET uid.data = 
                :newschool
                WHERE uid.fieldid = 4 AND uid.data = :oldschool;"; $data = array( ':oldschool' => $oldschool, ':newschool' => 
                $newschool
            ); try { $statement = $db->prepare($statement); $statement->execute($data); return $statement->rowCount();
            } catch (\Throwable $th) {
                throw $th;
            }
    }
    function correct_district_typo($oldsdistrict, $newsdistrict, $db){ $statement = " UPDATE mdl_user_info_data AS uid SET uid.data 
                = :newsdistrict WHERE uid.fieldid = 3 AND uid.data = :oldsdistrict;";
            $data = array( ':oldsdistrict' => $oldsdistrict, ':newsdistrict' => $newsdistrict ); try { $statement = 
                $db->prepare($statement); $statement->execute($data); return $statement->rowCount();
            } catch (\Throwable $th) {
                throw $th;
            }
    }
    function update_dsf($email,$nid,$phone, $db){ $statement = "SELECT u.username FROM mdl_user u LEFT JOIN mdl_user_info_data uid 
                        ON u.id = uid.userid AND uid.fieldid = 1 WHERE u.email = :email OR u.phone1 = :phone OR u.phone2 = :phone 
                        OR uid.data = :nid";
        try { $statement = $db->prepare($statement); $statement->execute(array(':email' => $email, ':nid' => $nid, ':phone' => 
            $phone)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC); if (!$results || !isset($results[0]['username'])) {
                return "User not found";
            }
            $username = $results[0]['username']; return(updateUser($username, 'dsf', '1', $db));
        } catch (\PDOException $e) {
            return $e->getMessage();
            //throw new Error($e->getMessage());
        }
    }
    // Get final course grade for a single user by NID, and also retrieve per-module grades
    function verifyCertificate($nid, $courseId, $db) { $statement = " SELECT c.id as Course_Id, c.shortname AS shortname, 
            c.fullname AS fullname, u.id AS User_Id, u.firstname AS firstname, u.lastname AS lastname, u.email AS email, 
            COALESCE(ROUND(gg.finalgrade,2),0) as finalgrade FROM mdl_user u INNER JOIN mdl_user_info_data uid ON uid.userid = u.id 
            AND uid.fieldid = 1 INNER JOIN mdl_role_assignments ra ON ra.userid = u.id INNER JOIN mdl_context ct ON ct.id = 
            ra.contextid INNER JOIN mdl_course c ON c.id = ct.instanceid INNER JOIN mdl_role r ON r.id = ra.roleid LEFT JOIN 
            (SELECT
                u.id AS userid, c.id as courseid, g.finalgrade AS finalgrade FROM mdl_user u JOIN mdl_grade_grades g ON g.userid = 
                u.id JOIN mdl_grade_items gi ON g.itemid = gi.id JOIN mdl_course c ON c.id = gi.courseid WHERE gi.itemtype = 
                'course') gg ON gg.userid = u.id and gg.courseid = c.id
            WHERE c.id = ? AND uid.data = ? ORDER BY finalgrade DESC "; try { $statement = $db->prepare($statement); 
            $statement->execute(array($courseId, $nid)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC);
            // If user/course found, fetch per-module grades
            if (!empty($results) && isset($results[0]['User_Id'])) { $userId = $results[0]['User_Id'];
                // Query for per-module grades (module name => grade)
                $moduleStmt = $db->prepare(" SELECT gi.itemname AS module_name, FLOOR((gg.finalgrade / 10) * 100) AS grade FROM 
                    mdl_grade_items gi LEFT JOIN mdl_grade_grades gg ON gg.itemid = gi.id AND gg.userid = :userId WHERE gi.courseid 
                    = :courseId
                        AND gi.itemtype IN ('mod') AND gi.itemname IS NOT NULL AND gi.itemname LIKE '%- Assessment' "); 
                $moduleStmt->execute(array(':courseId' => $courseId, ':userId' => $userId)); $moduleResults = 
                $moduleStmt->fetchAll(\PDO::FETCH_ASSOC);
                // Build modules associative array: module_name => grade
                $modules = []; foreach ($moduleResults as $row) { $modules[$row['module_name']] = $row['grade'];
                }
                // Merge modules array into main result
                $results[0]['modules'] = $modules;
            }
            return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    
    // Verify certificate by email and courseId - returns trainee info, course info, and certificate details
    function verify_certificate($courseId, $email, $db) {
        try {
            // First, fetch user information by email
            $userStmt = $db->prepare("
                SELECT
                    u.id AS user_id,
                    u.firstname,
                    u.lastname,
                    u.email,
                    IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 1), '') AS nid,
                    IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 3), '') AS district,
                    IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 4), '') AS school
                FROM mdl_user u
                WHERE u.email = :email
                LIMIT 1
            ");
            $userStmt->execute([':email' => $email]);
            $user = $userStmt->fetch(\PDO::FETCH_ASSOC);
            
            // Check if user exists
            if (!$user) {
                return [
                    "error" => true,
                    "message" => "User with email '" . $email . "' not found in the system"
                ];
            }
            
            $userId = $user['user_id'];
            
            // First, check if the course exists
            $courseCheckStmt = $db->prepare("
                SELECT id, fullname, shortname
                FROM mdl_course
                WHERE id = :courseId
                LIMIT 1
            ");
            $courseCheckStmt->execute([':courseId' => $courseId]);
            $courseExists = $courseCheckStmt->fetch(\PDO::FETCH_ASSOC);
            
            if (!$courseExists) {
                return [
                    "error" => true,
                    "message" => "Course with ID '" . $courseId . "' not found"
                ];
            }
            
            // Now fetch course information and verify enrollment
            $courseStmt = $db->prepare("
                SELECT
                    c.id AS course_id,
                    c.fullname AS course_name,
                    c.shortname AS course_shortname,
                    COALESCE(ROUND(gg.finalgrade, 2), 0) AS final_grade
                FROM mdl_course c
                INNER JOIN mdl_context ct ON ct.instanceid = c.id AND ct.contextlevel = 50
                INNER JOIN mdl_role_assignments ra ON ra.contextid = ct.id AND ra.userid = :userId
                INNER JOIN mdl_role r ON r.id = ra.roleid
                LEFT JOIN (
                    SELECT
                        u.id AS userid,
                        c.id AS courseid,
                        g.finalgrade AS finalgrade
                    FROM mdl_user u
                    JOIN mdl_grade_grades g ON g.userid = u.id
                    JOIN mdl_grade_items gi ON g.itemid = gi.id
                    JOIN mdl_course c ON c.id = gi.courseid
                    WHERE gi.itemtype = 'course'
                ) gg ON gg.userid = :userId AND gg.courseid = c.id
                WHERE c.id = :courseId
                LIMIT 1
            ");
            $courseStmt->execute([':userId' => $userId, ':courseId' => $courseId]);
            $course = $courseStmt->fetch(\PDO::FETCH_ASSOC);
            
            // Check if user is enrolled in the course
            if (!$course) {
                return [
                    "error" => true,
                    "message" => "User '" . $email . "' is not enrolled in course '" . $courseExists['fullname'] . "' (ID: " . $courseId . ")"
                ];
            }
            
            // Get module completion information using existing modules_report function
            $modules = modules_report($courseId, $userId, $db);
            
            // Generate certificate ID
            $certificateId = "CERT-" . strtoupper(substr(md5(uniqid()), 0, 8)) . "-" . strtoupper(substr(md5(time()), 0, 8)) . "-2025";
            
            // Build the response
            $response = [
                "error" => false,
                "trainee_name" => $user['firstname'] . ' ' . $user['lastname'],
                "email" => $user['email'],
                "nid" => $user['nid'],
                "district" => $user['district'],
                "school" => $user['school'],
                "course_name" => $course['course_name'],
                "course_shortname" => $course['course_shortname'],
                "final_grade" => $course['final_grade'],
                "certificate_id" => $certificateId,
                "completion_date" => "31st October 2025",
                "modules" => $modules
            ];
            
            return $response;
            
        } catch (\PDOException $e) {
            return [
                "error" => true,
                "message" => "Database error: " . $e->getMessage()
            ];
        } catch (\Exception $e) {
            return [
                "error" => true,
                "message" => "Error: " . $e->getMessage()
            ];
        }
    }
    // Get all users in a course
    function get_course_users($courseId, $db){ $statement = " SELECT u.id AS user_id, u.username, u.firstname AS first_name, 
                u.lastname AS last_name, u.email, FROM_UNIXTIME(u.firstaccess, '%Y-%m-%d %H:%i:%s') AS first_access, IFNULL((SELECT 
                g.name
                        FROM mdl_groups g JOIN mdl_groups_members gm ON g.id = gm.groupid WHERE gm.userid = u.id LIMIT 1), '') AS 
                        `group`,
                IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 1), '') AS nid, 
                IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 2), '') AS dob, 
                IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 5), '') AS 
                whatsapp_number, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 4), 
                '') AS school, IFNULL((SELECT UID.data FROM mdl_user_info_data UID WHERE UID.userid = u.id AND UID.fieldid = 3), 
                '') AS district
            FROM mdl_user u JOIN mdl_role_assignments ra ON ra.userid = u.id JOIN mdl_context ct ON ct.id = ra.contextid JOIN 
            mdl_course c ON c.id = ct.instanceid WHERE c.id = ?
              AND ra.roleid = (SELECT id FROM mdl_role WHERE shortname = 'student') "; try { $statement = $db->prepare($statement); 
            $statement->execute(array($courseId)); $results = $statement->fetchAll(\PDO::FETCH_ASSOC); return $results;
        } catch (\PDOException $e) {
            throw new Error($e->getMessage());
        }
    }
    // // Get users info from excel list
    // function get_users_info_from_excel($filepath, $db, $lookupField = 'email') { try { $spreadsheet = 
    //         \PhpOffice\PhpSpreadsheet\IOFactory::load($filepath);
    //     } catch (\Throwable $e) {
    //         return [["Error" => "Unable to read Excel file", "Details" => $e->getMessage()]];
    //     }
    //     $sheet = $spreadsheet->getActiveSheet(); $rows = $sheet->toArray();
    //     // Assuming first row is header
    //     $header = $rows[0]; $header[] = "First Name"; $header[] = "Last Name"; $header[] = "Username"; $header[] = "NID"; 
    //     $header[] = "DOB"; $header[] = "School"; $header[] = "District"; $header[] = "Status"; $final = []; $final[] = $header; 
    //     for ($i = 1; $i < count($rows); $i++) {
    //         $row = $rows[$i];
    //         // Skip empty rows
    //         if (empty(array_filter($row))) { continue;
    //         }
    //         // Case-insensitive lookup for header
    //         $lookupIndex = array_search(strtolower($lookupField), array_map('strtolower', $header)); if ($lookupIndex === false) 
    //         {
    //             continue; // skip this row if lookup field is missing
    //         }
    //         $lookupValue = isset($row[$lookupIndex]) ? trim($row[$lookupIndex]) : ''; $fieldColumnMap = [ 'email' => 'u.email', 
    //             'phone1' => 'u.phone1', 'username' => 'u.username'
    //         ]; $column = isset($fieldColumnMap[$lookupField]) ? $fieldColumnMap[$lookupField] : 'u.email'; $stmt = 
    //         $db->prepare("SELECT u.firstname, u.lastname, u.username,
    //             IFNULL((SELECT data FROM mdl_user_info_data WHERE userid = u.id AND fieldid = 1), '') AS nid, IFNULL((SELECT 
    //             data FROM mdl_user_info_data WHERE userid = u.id AND fieldid = 2), '') AS dob, IFNULL((SELECT data FROM 
    //             mdl_user_info_data WHERE userid = u.id AND fieldid = 4), '') AS school, IFNULL((SELECT data FROM 
    //             mdl_user_info_data WHERE userid = u.id AND fieldid = 3), '') AS district FROM mdl_user u WHERE $column = 
    //             :lookupValue LIMIT 1");
    //         $stmt->execute([':lookupValue' => $lookupValue]); $user = $stmt->fetch(PDO::FETCH_ASSOC); if ($user) { $row[] = 
    //             $user['firstname']; $row[] = $user['lastname']; $row[] = $user['username']; $row[] = $user['nid']; $row[] = 
    //             $user['dob']; $row[] = $user['school']; $row[] = $user['district']; $row[] = "Found";
    //         } else {
    //             $row = array_merge($row, array_fill(0, 8, '')); $row[count($row)-1] = "User not found";
    //         }
    //         $final[] = $row;
    //     }
    //     return $final;
    // }
?>
