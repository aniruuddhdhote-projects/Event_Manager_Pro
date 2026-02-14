import { useNavigate, useParams } from "react-router-dom";

const MemberList = ({ members }) => {
  const navigate = useNavigate();
  const { projectId } = useParams();

  return (
    <div>
      
      {members.map(member => (
        <div
          key={member._id}
          style={{ cursor: "pointer", padding: "10px", border: "1px solid #ddd" }}
          onClick={() =>
            navigate(`/projects/${projectId}/members/${member._id}`)
          }
        >
          <h4>{member.name}</h4>
          <p>{member.role}</p>
        </div>
      ))}
    </div>
  );
};

export default MemberList;
