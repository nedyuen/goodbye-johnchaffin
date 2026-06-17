import MessageForm from './MessageForm'
import PhotoUpload from './PhotoUpload'
import SectionTitle from './SectionTitle'

function Card({ title, children }) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-1.5 bg-navy" aria-hidden="true" />
      <div className="p-6">
        <h3 className="font-display font-bold text-xl uppercase tracking-wider text-navy mb-5">{title}</h3>
        {children}
      </div>
    </div>
  )
}

export default function IntakeSection({ closed }) {
  return (
    <section id="leave-something" className="py-16 bg-chalk">
      <div className="max-w-6xl mx-auto px-4">
        <SectionTitle subtitle="Leave John something to remember you by.">
          Leave Something
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Write a Message">
            <MessageForm closed={closed} />
          </Card>
          <Card title="Add a Photo">
            <PhotoUpload closed={closed} />
          </Card>
        </div>
      </div>
    </section>
  )
}
