from bs4 import BeautifulSoup
import requests

base_url = "https://docs.aws.amazon.com/service-authorization/latest/reference"
main_url = "https://docs.aws.amazon.com/service-authorization/latest/reference/reference_policies_actions-resources-contextkeys.html"

r = requests.get(main_url)

# Specify the filename
service_list_filename = 'service-urls.txt'


soup = BeautifulSoup(r.text, "html.parser")
# Find service list
service_list = soup.find("div", {"class": "highlights"}).find_all("li")

# Open the file in write mode ('w') and write service URLs
# Write each service URL to the file
try:
    with open(service_list_filename, 'w') as f:
        for service in service_list:
            service_url = base_url + service.find("a")["href"][1:]
            f.write(service_url + '\n')
    print(f"Successfully wrote the list to {service_list_filename}")
except IOError as e:
    print(f"Error writing to file: {e}")
