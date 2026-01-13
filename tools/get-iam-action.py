from bs4 import BeautifulSoup
import json
import sys
import requests
import os

# Function to write JSON data to a file
def write_json_to_file(data, filename):
    # Open the file in write mode ('w') and use json.dump()
    try:
        with open(filename, 'w') as f:
            json.dump(data, f, indent=4) # The 'indent=4' parameter makes the JSON file human-readable
        print(f"Successfully wrote the list to {filename}")
    except IOError as e:
        print(f"Error writing to file: {e}")

# Read argument URL from CLI and verify before proceeding
url = ""
allowed_service_filename = ""
if len(sys.argv) > 1:
    url = sys.argv[1]
    allowed_service_filename = sys.argv[2]

if url and allowed_service_filename:
    r = requests.get(url)
    soup = BeautifulSoup(r.text, "html.parser")
    output_dir = "public/json"

    # Find service prefix
    # It will locate in the first paragraph under the main content
    service_prefix = soup.find("div", {"id": "main-col-body"}).find("p").find("code").text

    # Create directory for service if not exists
    service_dir = f"../{output_dir}/{service_prefix}"
    if not os.path.exists(service_dir):
        os.makedirs(service_dir)

    print("Service Prefix Section:", service_prefix)

    # Read allowed services
    allowed_services = []
    with open(allowed_service_filename, "r") as f:
        allowed_services = [line.strip() for line in f.readlines()]
    
    if service_prefix not in allowed_services:
        print(f"Service prefix {service_prefix} is not in the allowed services list. Skipping...")
        sys.exit(0)

    tables = soup.find_all("table")

    # Loop in resource table
    # It is the 2nd table in the document
    if len(tables) > 1:
        resource_table = tables[1] # Second table

        # Extract table rows
        resources = {}
        for row in resource_table.find_all("tr"):
            cols = row.find_all("td")
            if len(cols) == 0:
                continue
            resource_type = cols[0].text.strip()
            arn = cols[1].text.strip()
            resources[resource_type] = arn


    # Loop in action table
    # It is the 1st table in the document
    if len(tables) > 0:
        action_table = tables[0]

    # Extract table rows
    row_span = 1
    current_action = ""
    access_level = ""
    resource_arns = []
    actions_master_data = {}
    for row in action_table.find_all("tr"):
        cols = row.find_all("td")
        if len(cols) == 0:
            continue
        if cols[0].has_attr("id"): 
            current_action = cols[0].text.strip().split()[0]
            access_level = cols[2].text.strip().lower()
            resource_type = cols[3].text.strip().replace("*", "")
            if resource_type != "" and resource_type in resources:
                resource_arns.append(resources[resource_type])
            if cols[0].has_attr("rowspan"):
                row_span = int(cols[0]["rowspan"])
            else:
                if len(resource_arns) == 0:
                    resource_arns = ["*"]
                data = {
                    "access_level": access_level,
                    "resource_arns": resource_arns
                }
                filename = f"/{output_dir}/{service_prefix}/{current_action}.json"
                write_json_to_file(data, f"..{filename}")
                actions_master_data[f"{service_prefix}:{current_action}"] = f"/json/{service_prefix}/{current_action}.json"
                access_level = ""
                resource_arns = []

        else:
            if row_span > 0:
                row_span -= 1
                resource_type = ""
                if "SCENARIO" not in cols[0].text:
                    resource_type = cols[0].text.strip().replace("*", "")
                else:
                    resource_type = cols[1].text.strip().replace("*", "")
                if resource_type in resources:
                    resource_arns.append(resources[resource_type]) 
                if row_span == 1:
                    if len(resource_arns) == 0:
                        resource_arns = ["*"]
                    data = {
                        "access_level": access_level,
                        "resource_arns": resource_arns
                    }
                    filename = f"/{output_dir}/{service_prefix}/{current_action}.json"
                    write_json_to_file(data, f"..{filename}")
                    actions_master_data[f"{service_prefix}:{current_action}"] = f"/json/{service_prefix}/{current_action}.json"
                    access_level = ""
                    resource_arns = []

    # Write actions master json file
    actions_master_filename = f"/{output_dir}/{service_prefix}-actions-master.json"
    write_json_to_file(actions_master_data, f"..{actions_master_filename}")

    # Update services master json file
    service_master_filename = f"../{output_dir}/services-master.json"
    with open(service_master_filename, "r") as f:
        data = json.load(f)

        data[f"{service_prefix}"] = f"/json/{service_prefix}-actions-master.json"

    with open(service_master_filename, "w") as f:
        json.dump(data, f)

    # Update service prefix to url
    service_url_filename = f"../{output_dir}/service-prefix-to-url.json"
    with open(service_url_filename, "r") as f:
        data = json.load(f)

        data[f"{service_prefix}"] = url

    with open(service_url_filename, "w") as f:
        json.dump(data, f)

else:
    print("Please provide a valid URL as a command-line argument.")
